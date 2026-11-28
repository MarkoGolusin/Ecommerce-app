
import {
  beforeAll,
  afterAll,
  beforeEach,
  describe,
  it,
  expect,
} from 'vitest';

import request from 'supertest';
import jwt from 'jsonwebtoken';

import { app } from '../src/app.js';
import { prisma } from '../src/config/database.js';

const JWT_SECRET = 'test-secret-for-automated-tests';

const firstUserEmail = 'cart-user-1@example.com';
const secondUserEmail = 'cart-user-2@example.com';

let firstUserId: number;
let secondUserId: number;

let firstUserToken: string;
let secondUserToken: string;

let categoryId: number;
let productId: number;

function authenticatedRequest(token: string) {
  return request.agent(app).set('Cookie', `accessToken=${token}`);
}

describe('Cart API', () => {
  beforeAll(async () => {
    process.env.JWT_SECRET = JWT_SECRET;

    // Clean up any records left by a previous test run.
    await prisma.user.deleteMany({
      where: {
        email: {
          in: [firstUserEmail, secondUserEmail],
        },
      },
    });

    // Create test users.
    const firstUser = await prisma.user.create({
      data: {
        name: 'Cart Test User 1',
        email: firstUserEmail,
        passwordHash: 'test-password-hash',
      },
    });

    const secondUser = await prisma.user.create({
      data: {
        name: 'Cart Test User 2',
        email: secondUserEmail,
        passwordHash: 'test-password-hash',
      },
    });

    firstUserId = firstUser.id;
    secondUserId = secondUser.id;

    firstUserToken = jwt.sign(
      { userId: firstUserId },
      JWT_SECRET,
      { expiresIn: '15m' },
    );

    secondUserToken = jwt.sign(
      { userId: secondUserId },
      JWT_SECRET,
      { expiresIn: '15m' },
    );

    // Create a category for test products.
    const category = await prisma.category.upsert({
      where: {
        name: 'Cart Test Category',
      },
      update: {},
      create: {
        name: 'Cart Test Category',
      },
    });

    categoryId = category.id;

    // Create a test product.
    const product = await prisma.product.create({
      data: {
        name: 'Cart Test Laptop',
        description: 'Product created for cart integration tests.',
        price: 500,
        rating: 4.5,
        reviews: 10,
        image: 'cart-test-laptop.jpg',
        categoryId,
      },
    });

    productId = product.id;
  });

  beforeEach(async () => {
    // Each test starts with empty carts.
    await prisma.cart.deleteMany({
      where: {
        userId: {
          in: [firstUserId, secondUserId],
        },
      },
    });
  });

  afterAll(async () => {
    await prisma.user.deleteMany({
      where: {
        email: {
          in: [firstUserEmail, secondUserEmail],
        },
      },
    });

    await prisma.product.deleteMany({
      where: {
        id: productId,
      },
    });

    await prisma.category.deleteMany({
      where: {
        id: categoryId,
      },
    });

    await prisma.$disconnect();
  });

  describe('GET /api/cart', () => {
    it('should return an empty cart for a new user', async () => {
      const response = await authenticatedRequest(firstUserToken)
        .get('/api/cart');

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.items).toEqual([]);
      expect(response.body.data.totalItems).toBe(0);
      expect(response.body.data.subtotal).toBe(0);
    });

    it('should reject unauthenticated requests', async () => {
      const response = await request(app)
        .get('/api/cart');

      expect(response.status).toBe(401);
      expect(response.body.success).toBe(false);
    });
  });

  describe('POST /api/cart/items', () => {
    it('should add a product to the cart', async () => {
      const response = await authenticatedRequest(firstUserToken)
        .post('/api/cart/items')
        .send({
          productId,
          quantity: 2,
        });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.items).toHaveLength(1);
      expect(response.body.data.items[0].productId).toBe(productId);
      expect(response.body.data.items[0].quantity).toBe(2);
      expect(response.body.data.totalItems).toBe(2);
      expect(response.body.data.subtotal).toBe(1000);
    });

    it('should increment quantity when adding an existing product', async () => {
      await authenticatedRequest(firstUserToken)
        .post('/api/cart/items')
        .send({
          productId,
          quantity: 2,
        });

      const response = await authenticatedRequest(firstUserToken)
        .post('/api/cart/items')
        .send({
          productId,
          quantity: 3,
        });

      expect(response.status).toBe(200);
      expect(response.body.data.items).toHaveLength(1);
      expect(response.body.data.items[0].quantity).toBe(5);
      expect(response.body.data.totalItems).toBe(5);
      expect(response.body.data.subtotal).toBe(2500);
    });

    it('should reject invalid product data', async () => {
      const response = await authenticatedRequest(firstUserToken)
        .post('/api/cart/items')
        .send({
          productId: -1,
          quantity: 0,
        });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });

    it('should return 404 for a nonexistent product', async () => {
      const response = await authenticatedRequest(firstUserToken)
        .post('/api/cart/items')
        .send({
          productId: 999999999,
          quantity: 1,
        });

      expect(response.status).toBe(404);
      expect(response.body.success).toBe(false);
    });
  });

  describe('PUT /api/cart/items/:id', () => {
    it('should update the quantity of a cart item', async () => {
      const addResponse = await authenticatedRequest(firstUserToken)
        .post('/api/cart/items')
        .send({
          productId,
          quantity: 2,
        });

      const itemId = addResponse.body.data.items[0].id;

      const response = await authenticatedRequest(firstUserToken)
        .put(`/api/cart/items/${itemId}`)
        .send({
          quantity: 5,
        });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.items[0].quantity).toBe(5);
      expect(response.body.data.subtotal).toBe(2500);
    });

    it('should reject invalid quantities', async () => {
      const response = await authenticatedRequest(firstUserToken)
        .put('/api/cart/items/1')
        .send({
          quantity: -2,
        });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });

    it('should not allow another user to update a cart item', async () => {
      const addResponse = await authenticatedRequest(firstUserToken)
        .post('/api/cart/items')
        .send({
          productId,
          quantity: 2,
        });

      const itemId = addResponse.body.data.items[0].id;

      const response = await authenticatedRequest(secondUserToken)
        .put(`/api/cart/items/${itemId}`)
        .send({
          quantity: 10,
        });

      expect(response.status).toBe(404);

      const item = await prisma.cartItem.findUnique({
        where: { id: itemId },
      });

      expect(item?.quantity).toBe(2);
    });
  });

  describe('DELETE /api/cart/items/:id', () => {
    it('should remove an item from the cart', async () => {
      const addResponse = await authenticatedRequest(firstUserToken)
        .post('/api/cart/items')
        .send({
          productId,
          quantity: 2,
        });

      const itemId = addResponse.body.data.items[0].id;

      const response = await authenticatedRequest(firstUserToken)
        .delete(`/api/cart/items/${itemId}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.items).toHaveLength(0);
      expect(response.body.data.totalItems).toBe(0);
    });

    it('should not allow another user to remove a cart item', async () => {
      const addResponse = await authenticatedRequest(firstUserToken)
        .post('/api/cart/items')
        .send({
          productId,
          quantity: 2,
        });

      const itemId = addResponse.body.data.items[0].id;

      const response = await authenticatedRequest(secondUserToken)
        .delete(`/api/cart/items/${itemId}`);

      expect(response.status).toBe(404);

      const item = await prisma.cartItem.findUnique({
        where: { id: itemId },
      });

      expect(item).not.toBeNull();
    });
  });

  describe('DELETE /api/cart', () => {
    it('should clear all items from the cart', async () => {
      await authenticatedRequest(firstUserToken)
        .post('/api/cart/items')
        .send({
          productId,
          quantity: 3,
        });

      const response = await authenticatedRequest(firstUserToken)
        .delete('/api/cart');

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.items).toEqual([]);
      expect(response.body.data.totalItems).toBe(0);
      expect(response.body.data.subtotal).toBe(0);
    });

    it('should not clear another user\'s cart', async () => {
      await authenticatedRequest(firstUserToken)
        .post('/api/cart/items')
        .send({
          productId,
          quantity: 3,
        });

      const response = await authenticatedRequest(secondUserToken)
        .delete('/api/cart');

      expect(response.status).toBe(200);

      const firstUserCart = await prisma.cart.findUnique({
        where: { userId: firstUserId },
        include: { items: true },
      });

      expect(firstUserCart?.items).toHaveLength(1);
      expect(firstUserCart?.items[0].quantity).toBe(3);
    });
  });
});
