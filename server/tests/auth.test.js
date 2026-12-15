'use strict';

const {
  app,
  request,
  auth,
  registerUser,
  uniqueEmail,
  uniqueUsername,
  DEFAULT_PASSWORD,
} = require('./helpers');

describe('Authentication', () => {
  it('registers a new user, hashes the password and sets a session cookie', async () => {
    const { response, payload } = await registerUser({ name: 'Ada Lovelace' });

    expect(response.status).toBe(201);
    expect(response.body.success).toBe(true);
    expect(response.body.data.user).toMatchObject({
      name: 'Ada Lovelace',
      email: payload.email,
      username: payload.username,
    });
    expect(response.body.data.user.id).toBeDefined();
    expect(response.body.data.user.password).toBeUndefined();
    expect(typeof response.body.data.token).toBe('string');

    const cookies = response.headers['set-cookie'] || [];
    expect(cookies.some((cookie) => cookie.startsWith('token=') && cookie.includes('HttpOnly'))).toBe(true);
  });

  it('rejects a duplicate email with 409', async () => {
    const first = await registerUser();
    const second = await registerUser({ email: first.payload.email });

    expect(second.response.status).toBe(409);
    expect(second.response.body.success).toBe(false);
    expect(second.response.body.errors?.[0]?.field).toBe('email');
  });

  it('rejects invalid registration payloads with field errors', async () => {
    const response = await request(app).post('/api/auth/register').send({
      name: 'A',
      username: 'no spaces allowed',
      email: 'not-an-email',
      password: 'short',
      acceptTerms: false,
    });

    expect(response.status).toBe(400);
    expect(response.body.success).toBe(false);
    const fields = (response.body.errors || []).map((error) => error.field);
    expect(fields).toEqual(expect.arrayContaining(['name', 'username', 'email', 'password', 'acceptTerms']));
  });

  it('logs in with email and username and returns the current user', async () => {
    const { payload } = await registerUser();

    const byEmail = await request(app)
      .post('/api/auth/login')
      .send({ identifier: payload.email, password: DEFAULT_PASSWORD });
    expect(byEmail.status).toBe(200);
    expect(byEmail.body.data.user.email).toBe(payload.email);

    const byUsername = await request(app)
      .post('/api/auth/login')
      .send({ identifier: payload.username, password: DEFAULT_PASSWORD });
    expect(byUsername.status).toBe(200);

    const me = await request(app).get('/api/auth/me').set(auth(byUsername.body.data.token));
    expect(me.status).toBe(200);
    expect(me.body.data.user.username).toBe(payload.username);
  });

  it('rejects incorrect credentials without leaking which field was wrong', async () => {
    const { payload } = await registerUser();

    const wrongPassword = await request(app)
      .post('/api/auth/login')
      .send({ identifier: payload.email, password: 'WrongPass999' });
    expect(wrongPassword.status).toBe(401);
    expect(wrongPassword.body.message).toMatch(/incorrect/i);

    const unknownUser = await request(app)
      .post('/api/auth/login')
      .send({ identifier: uniqueEmail('ghost'), password: DEFAULT_PASSWORD });
    expect(unknownUser.status).toBe(401);
    expect(unknownUser.body.message).toBe(wrongPassword.body.message);
  });

  it('requires a token for protected routes', async () => {
    const noToken = await request(app).get('/api/auth/me');
    expect(noToken.status).toBe(401);

    const badToken = await request(app).get('/api/auth/me').set(auth('not-a-real-token'));
    expect(badToken.status).toBe(401);
    expect(badToken.body.message).toMatch(/session|token/i);
  });

  it('changes the password and invalidates the old one', async () => {
    const { token, payload } = await registerUser();
    const newPassword = 'BrandNewPass456';

    const change = await request(app)
      .put('/api/auth/password')
      .set(auth(token))
      .send({ currentPassword: DEFAULT_PASSWORD, newPassword });
    expect(change.status).toBe(200);

    const oldLogin = await request(app)
      .post('/api/auth/login')
      .send({ identifier: payload.email, password: DEFAULT_PASSWORD });
    expect(oldLogin.status).toBe(401);

    const newLogin = await request(app)
      .post('/api/auth/login')
      .send({ identifier: payload.email, password: newPassword });
    expect(newLogin.status).toBe(200);
  });

  it('rejects a password change with the wrong current password', async () => {
    const { token } = await registerUser();

    const response = await request(app)
      .put('/api/auth/password')
      .set(auth(token))
      .send({ currentPassword: 'WrongCurrent1', newPassword: 'AnotherPass789' });

    expect(response.status).toBe(400);
    expect(response.body.message).toMatch(/current password/i);
  });

  it('rejects usernames that are already taken', async () => {
    const first = await registerUser();
    const second = await registerUser({ username: first.payload.username });

    expect(second.response.status).toBe(409);
    expect(second.response.body.errors?.[0]?.field).toBe('username');
  });
});
