'use strict';

const { app, request, auth, registerUser, createWorkout } = require('./helpers');

describe('Workouts API', () => {
  let token;
  let user;

  beforeEach(async () => {
    const session = await registerUser();
    token = session.token;
    user = session.user;
  });

  it('requires authentication for every workout route', async () => {
    const list = await request(app).get('/api/workouts');
    expect(list.status).toBe(401);

    const create = await request(app).post('/api/workouts').send({ title: 'No auth' });
    expect(create.status).toBe(401);
  });

  it('creates a workout, normalises tags and computes volume', async () => {
    const response = await createWorkout(token, {
      tags: [' Push ', 'push', 'UPPER'],
      exercises: [{ name: 'Bench press', sets: 4, reps: 8, weight: 60 }],
    });

    expect(response.status).toBe(201);
    const { workout } = response.body.data;
    expect(workout.title).toBe('Morning strength');
    expect(workout.user).toBe(user.id);
    expect(workout.tags).toEqual(['push', 'upper']);
    expect(workout.volume).toBe(4 * 8 * 60);
    expect(workout.exercises).toHaveLength(1);
  });

  it('creates a workout completion notification', async () => {
    await createWorkout(token, { title: 'Evening run', category: 'cardio', durationMin: 32 });

    const response = await request(app).get('/api/notifications?type=workout').set(auth(token));

    expect(response.status).toBe(200);
    expect(response.body.data.items).toHaveLength(1);
    expect(response.body.data.items[0].title).toMatch(/workout logged/i);
    expect(response.body.data.items[0].message).toContain('Evening run');
    expect(response.body.data.items[0].link).toBe('/workouts');
  });

  it('rejects invalid workout payloads', async () => {
    const missingTitle = await request(app).post('/api/workouts').set(auth(token)).send({ category: 'strength' });
    expect(missingTitle.status).toBe(400);
    expect(missingTitle.body.errors?.[0]?.field).toBe('title');

    const badCategory = await createWorkout(token, { category: 'yoga' });
    expect(badCategory.status).toBe(400);

    const badExercise = await createWorkout(token, { exercises: [{ sets: 3 }] });
    expect(badExercise.status).toBe(400);
    expect(badExercise.body.errors?.some((error) => error.field === 'exercises[0].name')).toBe(true);
  });

  it('lists workouts with pagination, filtering and search', async () => {
    await createWorkout(token, { title: 'Upper body push', category: 'strength', tags: ['push'] });
    await createWorkout(token, { title: 'Evening run', category: 'cardio', tags: ['run'] });
    await createWorkout(token, { title: 'Mobility flow', category: 'mobility', tags: ['recovery'], favorite: true });

    const all = await request(app).get('/api/workouts').set(auth(token));
    expect(all.status).toBe(200);
    expect(all.body.data.items).toHaveLength(3);
    expect(all.body.meta.total).toBe(3);

    const cardio = await request(app).get('/api/workouts?category=cardio').set(auth(token));
    expect(cardio.body.data.items).toHaveLength(1);
    expect(cardio.body.data.items[0].title).toBe('Evening run');

    const search = await request(app).get('/api/workouts?q=run').set(auth(token));
    expect(search.body.data.items).toHaveLength(1);

    const favorites = await request(app).get('/api/workouts?favorite=true').set(auth(token));
    expect(favorites.body.data.items).toHaveLength(1);
    expect(favorites.body.data.items[0].title).toBe('Mobility flow');

    const paged = await request(app).get('/api/workouts?limit=2&page=2').set(auth(token));
    expect(paged.body.data.items).toHaveLength(1);
    expect(paged.body.meta.pages).toBe(2);
  });

  it('gets, updates, favorites and deletes a workout', async () => {
    const created = await createWorkout(token);
    const id = created.body.data.workout._id;

    const fetched = await request(app).get(`/api/workouts/${id}`).set(auth(token));
    expect(fetched.status).toBe(200);
    expect(fetched.body.data.workout.title).toBe('Morning strength');

    const updated = await request(app)
      .put(`/api/workouts/${id}`)
      .set(auth(token))
      .send({ title: 'Heavy push day', durationMin: 60, notes: 'Felt strong.' });
    expect(updated.status).toBe(200);
    expect(updated.body.data.workout.title).toBe('Heavy push day');
    expect(updated.body.data.workout.durationMin).toBe(60);

    const favorite = await request(app).patch(`/api/workouts/${id}/favorite`).set(auth(token));
    expect(favorite.status).toBe(200);
    expect(favorite.body.data.favorite).toBe(true);

    const removed = await request(app).delete(`/api/workouts/${id}`).set(auth(token));
    expect(removed.status).toBe(200);

    const gone = await request(app).get(`/api/workouts/${id}`).set(auth(token));
    expect(gone.status).toBe(404);
  });

  it('returns workout metadata for filters', async () => {
    await createWorkout(token, { tags: ['push', 'upper'], favorite: true });

    const response = await request(app).get('/api/workouts/meta').set(auth(token));
    expect(response.status).toBe(200);
    expect(response.body.data.total).toBe(1);
    expect(response.body.data.favorites).toBe(1);
    expect(response.body.data.tags).toEqual(expect.arrayContaining(['push', 'upper']));
  });

  it('isolates workouts between users', async () => {
    const created = await createWorkout(token);
    const id = created.body.data.workout._id;

    const other = await registerUser({ name: 'Other Member' });

    const list = await request(app).get('/api/workouts').set(auth(other.token));
    expect(list.body.data.items).toHaveLength(0);

    const read = await request(app).get(`/api/workouts/${id}`).set(auth(other.token));
    expect(read.status).toBe(404);

    const update = await request(app).put(`/api/workouts/${id}`).set(auth(other.token)).send({ title: 'Hijacked' });
    expect(update.status).toBe(404);

    const remove = await request(app).delete(`/api/workouts/${id}`).set(auth(other.token));
    expect(remove.status).toBe(404);

    const stillThere = await request(app).get(`/api/workouts/${id}`).set(auth(token));
    expect(stillThere.status).toBe(200);
  });
});
