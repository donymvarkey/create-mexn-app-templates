import { describe, it, expect } from 'vitest';
import mongoose from 'mongoose';
import request from 'supertest';
import Server from '../src/Server.js';

describe('Health Route Integration Tests', () => {
  it('GET /api/v1/health should return 503 when database is disconnected', async () => {
    const server = new Server({
      port: 0,
      server_url: 'http://localhost:8000'
    });

    await server.configServer();
    await server.mountRoutes();

    if (!server.api) {
      throw new Error('Express api was not initialized');
    }

    const response = await request(server.api).get('/api/v1/health');

    expect(response.status).toBe(503);
    expect(response.body.status).toBe('error');
    expect(response.body.data.database).toBe('Disconnected');
    expect(response.body.data.application).toBeDefined();
    expect(response.body.data.timestamp).toBeDefined();
  });

  it('GET /api/v1/health should return 200 when database is connected', async () => {
    const server = new Server({
      port: 0,
      server_url: 'http://localhost:8000'
    });

    await server.configServer();
    await server.mountRoutes();

    if (!server.api) {
      throw new Error('Express api was not initialized');
    }

    const descriptor = Object.getOwnPropertyDescriptor(mongoose.connection, 'readyState');
    Object.defineProperty(mongoose.connection, 'readyState', {
      value: mongoose.ConnectionStates.connected,
      configurable: true
    });

    try {
      const response = await request(server.api).get('/api/v1/health');

      expect(response.status).toBe(200);
      expect(response.body.status).toBe('success');
      expect(response.body.data.database).toBe('Connected');
      expect(response.body.data.application).toBeDefined();
      expect(response.body.data.timestamp).toBeDefined();
    } finally {
      if (descriptor) {
        Object.defineProperty(mongoose.connection, 'readyState', descriptor);
      } else {
        delete (mongoose.connection as unknown as Record<string, unknown>).readyState;
      }
    }
  });
});
