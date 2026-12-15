'use strict';

const { app, request } = require('./helpers');

describe('Health check', () => {
  it('reports service and database status', async () => {
    const response = await request(app).get('/api/health');

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.data).toMatchObject({
      status: 'ok',
      service: 'pulsefit-api',
      env: 'test',
    });
    expect(typeof response.body.data.uptimeSec).toBe('number');
    expect(response.body.data.database).toBe('connected');
  });

  it('returns a JSON 404 for unknown routes', async () => {
    const response = await request(app).get('/api/does-not-exist');

    expect(response.status).toBe(404);
    expect(response.body.success).toBe(false);
    expect(response.body.message).toMatch(/not found/i);
  });
});
