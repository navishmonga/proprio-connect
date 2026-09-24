import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from '../src/app.module.js';

describe('AppController (e2e)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.setGlobalPrefix('api');
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  describe('Health', () => {
    it('/api/health/live (GET)', () => {
      return request(app.getHttpServer())
        .get('/api/health/live')
        .expect(200)
        .expect((res) => {
          expect(res.body).toHaveProperty('status', 'ok');
          expect(res.body).toHaveProperty('timestamp');
        });
    });
  });

  describe('Auth', () => {
    it('/api/auth/login (POST) - should fail without credentials', () => {
      return request(app.getHttpServer())
        .post('/api/auth/login')
        .send({})
        .expect(401);
    });

    it('/api/auth/register (POST) - should fail with invalid data', () => {
      return request(app.getHttpServer())
        .post('/api/auth/register')
        .send({
          email: 'invalid-email',
          password: 'weak',
        })
        .expect(400);
    });

    it('/api/auth/me (GET) - should fail without token', () => {
      return request(app.getHttpServer())
        .get('/api/auth/me')
        .expect(401);
    });
  });

  describe('Properties', () => {
    it('/api/properties (GET) - should require authentication', () => {
      return request(app.getHttpServer())
        .get('/api/properties')
        .expect(401);
    });
  });

  describe('Maintenance', () => {
    it('/api/maintenance (GET) - should require authentication', () => {
      return request(app.getHttpServer())
        .get('/api/maintenance')
        .expect(401);
    });
  });

  describe('Payments', () => {
    it('/api/payments (GET) - should require authentication', () => {
      return request(app.getHttpServer())
        .get('/api/payments')
        .expect(401);
    });
  });

  describe('Messages', () => {
    it('/api/messages (GET) - should require authentication', () => {
      return request(app.getHttpServer())
        .get('/api/messages')
        .expect(401);
    });
  });
});
