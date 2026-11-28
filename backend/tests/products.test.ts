
import {
  beforeAll,
  afterAll,
  beforeEach,
  afterEach,
  describe,
  it,
  expect,
} from 'vitest';

import request from 'supertest';

import { app } from '../src/app.js';
import { prisma } from '../src/config/database.js';

let categoryId: number;
let productId: number;

describe('Products API', () => {
  beforeAll(async () => {
    const category = await prisma.category.create({
      data: {
        name: 'Test Electronics',
      },
    });

    categoryId = category.id;
  });


beforeEach(async () => {
  const product = await prisma.product.create({
    data: {
      name: 'Test Laptop',
      description: 'A laptop created for automated testing.',
      price: 999.99,
      image: 'test-laptop.jpg',
      rating: 4.5,
      reviews: 10,
      categoryId,
    },
  });

  productId = product.id;
});


  afterEach(async () => {
    await prisma.product.deleteMany({
      where: {
        categoryId,
      },
    });
  });

  afterAll(async () => {
    await prisma.category.delete({
      where: {
        id: categoryId,
      },
    });

    await prisma.$disconnect();
  });

  describe('GET /api/products', () => {
    it('should return all products', async () => {
      const response = await request(app)
        .get('/api/products');

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.count).toBeGreaterThanOrEqual(1);

      const product = response.body.data.find(
        (item: { id: number }) => item.id === productId,
      );

      expect(product).toBeDefined();
      expect(product.name).toBe('Test Laptop');
      expect(product.category.name).toBe('Test Electronics');
    });

    it('should return an empty array when no products exist', async () => {
      await prisma.product.deleteMany({
        where: {
          categoryId,
        },
      });

      const response = await request(app)
        .get('/api/products');

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.count).toBe(0);
      expect(response.body.data).toEqual([]);
    });
  });

  describe('GET /api/products/:id', () => {
    it('should return a product by ID', async () => {
      const response = await request(app)
        .get(`/api/products/${productId}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.id).toBe(productId);
      expect(response.body.data.name).toBe('Test Laptop');
      expect(response.body.data.category.name).toBe('Test Electronics');
    });

    it('should return 404 when the product does not exist', async () => {
      const response = await request(app)
        .get('/api/products/999999999');

      expect(response.status).toBe(404);
      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe('Product not found');
    });

    it('should reject an invalid product ID', async () => {
      const response = await request(app)
        .get('/api/products/invalid');

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe('Invalid product ID');
    });

    it('should reject a negative product ID', async () => {
      const response = await request(app)
        .get('/api/products/-1');

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });

    it('should reject a decimal product ID', async () => {
      const response = await request(app)
        .get('/api/products/1.5');

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });
  });
});
