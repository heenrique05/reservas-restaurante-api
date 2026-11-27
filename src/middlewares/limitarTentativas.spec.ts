import express from 'express';
import request from 'supertest';
import { limitarTentativas } from './limitarTentativas';

describe('limitarTentativas', () => {
  it('should answer 429 after the limit and keep the standard response format', async () => {
    const app = express();
    app.post('/login', limitarTentativas(3), (_req, res) => {
      res.json({ sucesso: true });
    });

    for (let i = 0; i < 3; i++) {
      expect((await request(app).post('/login')).status).toBe(200);
    }
    const bloqueado = await request(app).post('/login');

    expect(bloqueado.status).toBe(429);
    expect(bloqueado.body).toEqual({ sucesso: false, mensagem: expect.stringContaining('Muitas tentativas') });
  });
});
