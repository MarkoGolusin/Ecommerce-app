
import { beforeAll, afterAll, beforeEach, describe, it, expect } from 'vitest';
import request from 'supertest';
import bcrypt from 'bcryptjs';

import { app } from '../src/app.js';
import { prisma } from '../src/config/database.js';

const testUser = {
  name: 'Test User',
  email: 'test@example.com',
  password: 'Password123!',
};

describe('Authentication API', () => {
  beforeAll(async () => {
    process.env.JWT_SECRET = 'test-secret-for-automated-tests';
  });

  beforeEach(async () => {
    await prisma.user.deleteMany({
      where: {
        email: testUser.email,
      },
    });
  });

  afterAll(async () => {
    await prisma.user.deleteMany({
      where: {
        email: testUser.email,
      },
    });

    await prisma.$disconnect();
  });

  describe('POST /api/auth/register', () => {
    it('should register a new user', async () => {
      const response = await request(app)
        .post('/api/auth/register')
        .send(testUser);

      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
      expect(response.body.data.user.email).toBe(testUser.email);
      expect(response.body.data.user.name).toBe(testUser.name);
      expect(response.body.data.user.passwordHash).toBeUndefined();
      expect(response.headers['set-cookie']).toBeDefined();
    });

    it('should reject duplicate email addresses', async () => {
      await request(app)
        .post('/api/auth/register')
        .send(testUser);

      const response = await request(app)
        .post('/api/auth/register')
        .send(testUser);

      expect(response.status).toBe(409);
      expect(response.body.success).toBe(false);
    });

    it('should reject invalid registration data', async () => {
      const response = await request(app)
        .post('/api/auth/register')
        .send({
          name: 'A',
          email: 'invalid-email',
          password: '123',
        });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });

    it('should store a hashed password', async () => {
      await request(app)
        .post('/api/auth/register')
        .send(testUser);

      const user = await prisma.user.findUnique({
        where: { email: testUser.email },
      });

      expect(user).not.toBeNull();

      const passwordMatches = await bcrypt.compare(
        testUser.password,
        user!.passwordHash,
      );

      expect(passwordMatches).toBe(true);
      expect(user!.passwordHash).not.toBe(testUser.password);
    });
  });

  describe('POST /api/auth/login', () => {
    beforeEach(async () => {
      await request(app)
        .post('/api/auth/register')
        .send(testUser);
    });

    it('should log in with valid credentials', async () => {
      const response = await request(app)
        .post('/api/auth/login')
        .send({
          email: testUser.email,
          password: testUser.password,
        });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.user.email).toBe(testUser.email);
      expect(response.headers['set-cookie']).toBeDefined();
    });

    it('should reject an incorrect password', async () => {
      const response = await request(app)
        .post('/api/auth/login')
        .send({
          email: testUser.email,
          password: 'WrongPassword123!',
        });

      expect(response.status).toBe(401);
      expect(response.body.success).toBe(false);
    });

    it('should reject an unknown email address', async () => {
      const response = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'unknown@example.com',
          password: testUser.password,
        });

      expect(response.status).toBe(401);
    });
  });


describe('POST /api/auth/logout', () => {
  it('should log out and clear the authentication cookie', async () => {
    const response = await request(app)
      .post('/api/auth/logout');

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);

    const cookies = response.headers['set-cookie'];

    expect(cookies).toBeDefined();

    const cookieHeader = Array.isArray(cookies)
      ? cookies.join(';')
      : cookies;

    expect(cookieHeader).toContain('accessToken=');
    expect(cookieHeader).toMatch(/Expires=Thu, 01 Jan 1970/i);
  });
});


  describe('GET /api/auth/me', () => {
    it('should return the authenticated user', async () => {
      const agent = request.agent(app);

      await agent
        .post('/api/auth/register')
        .send(testUser);

      const response = await agent.get('/api/auth/me');

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.user.email).toBe(testUser.email);
    });

    it('should reject unauthenticated requests', async () => {
      const response = await request(app)
        .get('/api/auth/me');

      expect(response.status).toBe(401);
      expect(response.body.success).toBe(false);
    });
  });
});
