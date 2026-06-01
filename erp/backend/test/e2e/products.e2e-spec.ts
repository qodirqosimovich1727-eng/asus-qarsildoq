import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from '../../src/app.module';

describe('ProductsController (e2e)', () => {
  let app: INestApplication;
  let accessToken: string;
  let createdProductId: string;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
    await app.init();

    // Authenticate
    const loginRes = await request(app.getHttpServer())
      .post('/auth/login')
      .send({ email: 'admin@demo.com', password: 'Admin123!' });

    accessToken = loginRes.body.data.accessToken;
  });

  afterAll(async () => {
    await app.close();
  });

  describe('GET /products', () => {
    it('should return paginated product list', () => {
      return request(app.getHttpServer())
        .get('/products')
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200)
        .expect((res) => {
          expect(res.body.success).toBe(true);
          expect(Array.isArray(res.body.data)).toBe(true);
          expect(res.body.meta).toHaveProperty('page');
          expect(res.body.meta).toHaveProperty('limit');
          expect(res.body.meta).toHaveProperty('total');
          expect(res.body.meta).toHaveProperty('totalPages');
        });
    });

    it('should search products by name/sku', () => {
      return request(app.getHttpServer())
        .get('/products?search=Samsung')
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200)
        .expect((res) => {
          expect(res.body.success).toBe(true);
          expect(res.body.data.length).toBeGreaterThan(0);
          res.body.data.forEach((product: any) => {
            const matchesName = product.name.toLowerCase().includes('samsung');
            const matchesSku = product.sku.toLowerCase().includes('samsung');
            expect(matchesName || matchesSku).toBe(true);
          });
        });
    });
  });

  describe('POST /products', () => {
    it('should create a product with valid data', () => {
      return request(app.getHttpServer())
        .post('/products')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({
          sku: 'TEST-001',
          name: 'Test Product',
          cost_price: 10000,
          selling_price: 15000,
          unit: 'piece',
          min_stock_level: 5,
          max_stock_level: 100,
        })
        .expect(201)
        .expect((res) => {
          expect(res.body.success).toBe(true);
          expect(res.body.data).toHaveProperty('id');
          expect(res.body.data.sku).toBe('TEST-001');
          expect(res.body.data.name).toBe('Test Product');
          createdProductId = res.body.data.id;
        });
    });

    it('should return validation error on missing required fields', () => {
      return request(app.getHttpServer())
        .post('/products')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({
          description: 'Missing name and sku',
        })
        .expect(400)
        .expect((res) => {
          expect(res.body.success).toBe(false);
          expect(res.body.error.code).toBe('GEN_001');
        });
    });
  });

  describe('GET /products/:id', () => {
    it('should return a product by ID', () => {
      return request(app.getHttpServer())
        .get(`/products/${createdProductId}`)
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200)
        .expect((res) => {
          expect(res.body.success).toBe(true);
          expect(res.body.data.id).toBe(createdProductId);
          expect(res.body.data.sku).toBe('TEST-001');
        });
    });
  });

  describe('PUT /products/:id', () => {
    it('should update product fields', () => {
      return request(app.getHttpServer())
        .put(`/products/${createdProductId}`)
        .set('Authorization', `Bearer ${accessToken}`)
        .send({
          name: 'Updated Test Product',
          selling_price: 18000,
        })
        .expect(200)
        .expect((res) => {
          expect(res.body.success).toBe(true);
          expect(res.body.data.name).toBe('Updated Test Product');
          expect(res.body.data.selling_price).toBe(18000);
        });
    });
  });

  describe('DELETE /products/:id', () => {
    it('should soft delete a product', () => {
      return request(app.getHttpServer())
        .delete(`/products/${createdProductId}`)
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200)
        .expect((res) => {
          expect(res.body.success).toBe(true);
        });
    });
  });
});
