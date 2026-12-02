import { Test } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import { allowedFrontendOrigins, localCorsOptions } from '../src/config/cors';

describe('REST API', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const module = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = module.createNestApplication();
    app.setGlobalPrefix('api/v1');
    app.enableCors(localCorsOptions());
    app.useGlobalPipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }));
    await app.init();
  });
  afterAll(() => app.close());

  it('responds to health and validates DTOs', async () => {
    await request(app.getHttpServer()).get('/api/v1/health').expect(200);
    await request(app.getHttpServer()).post('/api/v1/keys/generate').send({ curve: 'invalid' }).expect(400);
  });

  it('encrypts and decrypts through API', async () => {
    const keys = await request(app.getHttpServer()).post('/api/v1/keys/generate').send({ curve: 'P-256' }).expect(201);
    const enc = await request(app.getHttpServer()).post('/api/v1/encryption/encrypt').send({ plaintext: 'API test', publicKey: keys.body.publicKey }).expect(201);
    const dec = await request(app.getHttpServer()).post('/api/v1/encryption/decrypt').send({ envelope: enc.body.envelope, privateKey: keys.body.privateKey }).expect(201);
    expect(dec.body.plaintext).toBe('API test');
  });

  it.each([
    'http://localhost:5173',
    'http://127.0.0.1:5173',
    'http://localhost:5174',
    'http://127.0.0.1:5174',
  ])('allows local frontend origin %s', async origin => {
    const response = await request(app.getHttpServer()).get('/api/v1/health').set('Origin', origin).expect(200);
    expect(response.headers['access-control-allow-origin']).toBe(origin);
  });

  it('handles preflight and validation errors with CORS headers', async () => {
    const origin = 'http://127.0.0.1:5174';
    const preflight = await request(app.getHttpServer()).options('/api/v1/keys/generate')
      .set('Origin', origin).set('Access-Control-Request-Method', 'POST')
      .set('Access-Control-Request-Headers', 'content-type').expect(204);
    expect(preflight.headers['access-control-allow-origin']).toBe(origin);
    expect(preflight.headers['access-control-allow-methods']).toContain('POST');
    const failure = await request(app.getHttpServer()).post('/api/v1/keys/generate')
      .set('Origin', origin).send({ curve: 'invalid' }).expect(400);
    expect(failure.headers['access-control-allow-origin']).toBe(origin);
  });

  it('does not grant CORS access to an unapproved origin', async () => {
    const response = await request(app.getHttpServer()).get('/api/v1/health')
      .set('Origin', 'http://unapproved.example').expect(200);
    expect(response.headers['access-control-allow-origin']).toBeUndefined();
  });

  it('trims configured origins and avoids duplicates', () => {
    const origins = allowedFrontendOrigins('  http://localhost:5174  , http://localhost:6000, ');
    expect(origins).toContain('http://localhost:6000');
    expect(origins.filter(value => value === 'http://localhost:5174')).toHaveLength(1);
  });
});
