'use strict';

const { app, request, auth, registerUser, createNutritionEntry } = require('./helpers');
const { toDateKey } = require('../src/utils/date');

describe('Nutrition API', () => {
  let token;

  beforeEach(async () => {
    const session = await registerUser();
    token = session.token;
  });

  it('requires authentication', async () => {
    const response = await request(app).get('/api/nutrition');
    expect(response.status).toBe(401);
  });

  it('returns an empty day with calculated targets', async () => {
    const response = await request(app).get('/api/nutrition').set(auth(token));

    expect(response.status).toBe(200);
    expect(response.body.data.entries).toHaveLength(0);
    expect(response.body.data.meals).toHaveLength(4);
    expect(response.body.data.totals).toEqual({ calories: 0, protein: 0, carbs: 0, fat: 0 });
    expect(response.body.data.targets.calories).toBeGreaterThan(0);
  });

  it('creates entries and aggregates the day by meal', async () => {
    const breakfast = await createNutritionEntry(token, {
      mealType: 'breakfast',
      foodName: 'Oats',
      calories: 300,
      protein: 10,
      carbs: 50,
      fat: 6,
    });
    expect(breakfast.status).toBe(201);

    await createNutritionEntry(token, {
      mealType: 'lunch',
      foodName: 'Chicken and rice',
      calories: 550,
      protein: 45,
      carbs: 60,
      fat: 12,
    });

    const day = await request(app).get('/api/nutrition').set(auth(token));
    expect(day.status).toBe(200);
    expect(day.body.data.entries).toHaveLength(2);
    expect(day.body.data.totals).toEqual({ calories: 850, protein: 55, carbs: 110, fat: 18 });

    const breakfastBucket = day.body.data.meals.find((meal) => meal.type === 'breakfast');
    expect(breakfastBucket.entries).toHaveLength(1);
    expect(breakfastBucket.totals.calories).toBe(300);

    const lunchBucket = day.body.data.meals.find((meal) => meal.type === 'lunch');
    expect(lunchBucket.entries).toHaveLength(1);
  });

  it('validates meal type and food name', async () => {
    const badMeal = await createNutritionEntry(token, { mealType: 'brunch' });
    expect(badMeal.status).toBe(400);
    expect(badMeal.body.errors?.[0]?.field).toBe('mealType');

    const badFood = await createNutritionEntry(token, { foodName: '' });
    expect(badFood.status).toBe(400);
    expect(badFood.body.errors?.[0]?.field).toBe('foodName');
  });

  it('updates and deletes an entry', async () => {
    const created = await createNutritionEntry(token);
    const id = created.body.data.entry._id;

    const updated = await request(app)
      .put(`/api/nutrition/${id}`)
      .set(auth(token))
      .send({ calories: 420, protein: 18 });
    expect(updated.status).toBe(200);
    expect(updated.body.data.entry.calories).toBe(420);
    expect(updated.body.data.entry.protein).toBe(18);

    const removed = await request(app).delete(`/api/nutrition/${id}`).set(auth(token));
    expect(removed.status).toBe(200);

    const day = await request(app).get('/api/nutrition').set(auth(token));
    expect(day.body.data.entries).toHaveLength(0);
  });

  it('sets and updates water intake for a day', async () => {
    const set = await request(app).put('/api/nutrition/water').set(auth(token)).send({ waterMl: 1500 });
    expect(set.status).toBe(200);
    expect(set.body.data.waterMl).toBe(1500);

    const update = await request(app).put('/api/nutrition/water').set(auth(token)).send({ waterMl: 2000 });
    expect(update.status).toBe(200);
    expect(update.body.data.waterMl).toBe(2000);

    const day = await request(app).get('/api/nutrition').set(auth(token));
    expect(day.body.data.waterMl).toBe(2000);

    const invalid = await request(app).put('/api/nutrition/water').set(auth(token)).send({ waterMl: -50 });
    expect(invalid.status).toBe(400);
  });

  it('returns a daily range with zero-filled days', async () => {
    await createNutritionEntry(token, { calories: 500 });
    const today = new Date();
    const from = toDateKey(new Date(today.getFullYear(), today.getMonth(), today.getDate() - 2));

    const response = await request(app).get(`/api/nutrition/range?from=${from}`).set(auth(token));
    expect(response.status).toBe(200);
    expect(response.body.data.days.length).toBeGreaterThanOrEqual(3);
    const todayKey = toDateKey(today);
    const todayBucket = response.body.data.days.find((day) => day.date === todayKey);
    expect(todayBucket.calories).toBe(500);
  });

  it('isolates nutrition entries between users', async () => {
    const created = await createNutritionEntry(token);
    const id = created.body.data.entry._id;

    const other = await registerUser({ name: 'Other Member' });

    const list = await request(app).get('/api/nutrition').set(auth(other.token));
    expect(list.body.data.entries).toHaveLength(0);

    const update = await request(app).put(`/api/nutrition/${id}`).set(auth(other.token)).send({ calories: 1 });
    expect(update.status).toBe(404);

    const remove = await request(app).delete(`/api/nutrition/${id}`).set(auth(other.token));
    expect(remove.status).toBe(404);
  });

  it('returns food presets for quick logging', async () => {
    const response = await request(app).get('/api/nutrition/presets').set(auth(token));
    expect(response.status).toBe(200);
    expect(Array.isArray(response.body.data.presets)).toBe(true);
    expect(response.body.data.presets.length).toBeGreaterThan(5);
  });
});
