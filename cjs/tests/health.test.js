const test = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');
const request = require('supertest');
const Server = require('../src/Server');

test('Health Route Integration Tests', async (t) => {
  const server = new Server({
    port: 0,
    server_url: 'http://localhost:8000',
  });

  await server.configServer();
  await server.mountRoutes();

  await t.test(
    'GET /api/v1/health should return 503 when database is disconnected',
    async () => {
      const response = await request(server.api).get('/api/v1/health');

      assert.equal(response.status, 503);
      assert.equal(response.body.status, 'error');
      assert.equal(response.body.data.database, 'Disconnected');
      assert.ok(response.body.data.application);
      assert.ok(response.body.data.timestamp);
    },
  );

  await t.test(
    'GET /api/v1/health should return 200 when database is connected',
    async () => {
      const descriptor = Object.getOwnPropertyDescriptor(
        mongoose.connection,
        'readyState',
      );
      Object.defineProperty(mongoose.connection, 'readyState', {
        value: 1,
        configurable: true,
      });

      try {
        const response = await request(server.api).get('/api/v1/health');

        assert.equal(response.status, 200);
        assert.equal(response.body.status, 'success');
        assert.equal(response.body.data.database, 'Connected');
        assert.ok(response.body.data.application);
        assert.ok(response.body.data.timestamp);
      } finally {
        if (descriptor) {
          Object.defineProperty(mongoose.connection, 'readyState', descriptor);
        } else {
          delete mongoose.connection.readyState;
        }
      }
    },
  );
});
