'use strict';

const { app, request, auth, registerUser } = require('./helpers');
const { User } = require('../src/models');

const FEEDBACK = {
  name: 'Test Runner',
  email: 'runner@pulsefit.test',
  category: 'bug',
  subject: 'Charts fail to load on Safari',
  message: 'The analytics charts stay blank when I open the dashboard in Safari 17.',
};

async function promoteToAdmin(session) {
  await User.updateOne({ email: session.payload.email }, { $set: { role: 'admin' } });
  return session.token;
}

async function submitFeedback(token, overrides = {}) {
  return request(app)
    .post('/api/feedback')
    .set(auth(token))
    .send({ ...FEEDBACK, ...overrides });
}

describe('Feedback API', () => {
  let userSession;
  let adminToken;

  beforeEach(async () => {
    userSession = await registerUser();
    adminToken = await promoteToAdmin(userSession);
  });

  it('creates feedback and returns it in the member ticket list', async () => {
    const response = await submitFeedback(userSession.token);
    expect(response.status).toBe(201);
    expect(response.body.data.feedback.status).toBe('open');

    const mine = await request(app).get('/api/feedback/mine').set(auth(userSession.token));
    expect(mine.status).toBe(200);
    expect(mine.body.data.items).toHaveLength(1);
    expect(mine.body.data.items[0].subject).toBe(FEEDBACK.subject);
  });

  it('blocks non-admins from the moderation endpoints', async () => {
    const created = await submitFeedback(userSession.token);
    const id = created.body.data.feedback._id;

    const other = await registerUser();
    const list = await request(app).get('/api/feedback').set(auth(other.token));
    expect(list.status).toBe(403);

    const status = await request(app)
      .patch(`/api/feedback/${id}/status`)
      .set(auth(other.token))
      .send({ status: 'resolved' });
    expect(status.status).toBe(403);

    const reply = await request(app)
      .post(`/api/feedback/${id}/replies`)
      .set(auth(other.token))
      .send({ message: 'Trying to reply' });
    expect(reply.status).toBe(403);
  });

  it('lists tickets with status counts, search and filters for admins', async () => {
    await submitFeedback(userSession.token, {
      subject: 'Dark mode contrast',
      category: 'general',
      message: 'Muted labels are hard to read in dark mode on my laptop.',
    });
    await submitFeedback(userSession.token, { subject: 'Safari charts blank', category: 'bug' });

    const all = await request(app).get('/api/feedback').set(auth(adminToken));
    expect(all.status).toBe(200);
    expect(all.body.data.items).toHaveLength(2);
    expect(all.body.data.counts).toEqual({ open: 2, in_progress: 0, resolved: 0 });
    expect(all.body.meta.total).toBe(2);

    const search = await request(app).get('/api/feedback?q=safari').set(auth(adminToken));
    expect(search.status).toBe(200);
    expect(search.body.data.items).toHaveLength(1);
    expect(search.body.data.items[0].subject).toBe('Safari charts blank');

    const filtered = await request(app).get('/api/feedback?category=general').set(auth(adminToken));
    expect(filtered.body.data.items).toHaveLength(1);
    expect(filtered.body.data.items[0].category).toBe('general');
  });

  it('lets an admin reply and resolve a ticket, notifying the member', async () => {
    const created = await submitFeedback(userSession.token);
    const id = created.body.data.feedback._id;

    const reply = await request(app)
      .post(`/api/feedback/${id}/replies`)
      .set(auth(adminToken))
      .send({ message: 'Thanks for the report — a fix is on the way.' });
    expect(reply.status).toBe(200);
    expect(reply.body.data.feedback.replies).toHaveLength(1);
    expect(reply.body.data.feedback.status).toBe('in_progress');

    const resolved = await request(app)
      .patch(`/api/feedback/${id}/status`)
      .set(auth(adminToken))
      .send({ status: 'resolved' });
    expect(resolved.status).toBe(200);
    expect(resolved.body.data.feedback.status).toBe('resolved');

    const notifications = await request(app)
      .get('/api/notifications')
      .set(auth(userSession.token));
    expect(notifications.body.data.items.some((item) => /support replied/i.test(item.title))).toBe(true);
  });

  it('rejects invalid statuses and malformed ticket ids', async () => {
    const created = await submitFeedback(userSession.token);
    const id = created.body.data.feedback._id;

    const badStatus = await request(app)
      .patch(`/api/feedback/${id}/status`)
      .set(auth(adminToken))
      .send({ status: 'pending' });
    expect(badStatus.status).toBe(400);

    const badId = await request(app)
      .patch('/api/feedback/not-a-real-id/status')
      .set(auth(adminToken))
      .send({ status: 'resolved' });
    expect(badId.status).toBe(400);
  });
});
