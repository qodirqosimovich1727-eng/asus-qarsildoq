import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from '../../src/app.module';

describe('WarehouseController (e2e)', () => {
  let app: INestApplication;
  let accessToken: string;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
    await app.init();

    const loginRes = await request(app.getHttpServer())
      .post('/auth/login')
      .send({ email: 'admin@demo.com', password: 'Admin123!' });

    accessToken = loginRes.body.data.accessToken;
  });

  afterAll(async () => {
    await app.close();
  });

  describe('POST /stock/movements - Receipt', () => {
    it('should increase stock on receipt movement', async () => {
      const productId = '00000000-0000-4000-c000-000000000001';
      const warehouseId = '00000000-0000-4000-d000-000000000001';

      // Get initial stock
      const initialStock = await request(app.getHttpServer())
        .get(`/stock?product_id=${productId}&warehouse_id=${warehouseId}`)
        .set('Authorization', `Bearer ${accessToken}`);

      const initialQty = initialStock.body.data?.[0]?.quantity || 0;

      // Create receipt movement
      const res = await request(app.getHttpServer())
        .post('/stock/movements')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({
          type: 'receipt',
          product_id: productId,
          to_warehouse_id: warehouseId,
          quantity: 50,
          unit_cost: 3800000,
          reference_type: 'manual',
          reason: 'Initial stock receipt',
        })
        .expect(201);

      expect(res.body.success).toBe(true);
      expect(res.body.data.type).toBe('receipt');

      // Verify stock increased
      const updatedStock = await request(app.getHttpServer())
        .get(`/stock?product_id=${productId}&warehouse_id=${warehouseId}`)
        .set('Authorization', `Bearer ${accessToken}`);

      expect(updatedStock.body.data[0].quantity).toBe(initialQty + 50);
    });
  });

  describe('POST /stock/movements - Shipment', () => {
    it('should decrease stock on shipment movement', async () => {
      const productId = '00000000-0000-4000-c000-000000000001';
      const warehouseId = '00000000-0000-4000-d000-000000000001';

      const initialStock = await request(app.getHttpServer())
        .get(`/stock?product_id=${productId}&warehouse_id=${warehouseId}`)
        .set('Authorization', `Bearer ${accessToken}`);

      const initialQty = initialStock.body.data[0].quantity;

      const res = await request(app.getHttpServer())
        .post('/stock/movements')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({
          type: 'shipment',
          product_id: productId,
          from_warehouse_id: warehouseId,
          quantity: 10,
          reference_type: 'manual',
          reason: 'Test shipment',
        })
        .expect(201);

      expect(res.body.success).toBe(true);

      const updatedStock = await request(app.getHttpServer())
        .get(`/stock?product_id=${productId}&warehouse_id=${warehouseId}`)
        .set('Authorization', `Bearer ${accessToken}`);

      expect(updatedStock.body.data[0].quantity).toBe(initialQty - 10);
    });
  });

  describe('POST /stock/transfer', () => {
    it('should move stock between warehouses', async () => {
      const productId = '00000000-0000-4000-c000-000000000002';
      const fromWarehouse = '00000000-0000-4000-d000-000000000001';
      const toWarehouse = '00000000-0000-4000-d000-000000000002';

      const res = await request(app.getHttpServer())
        .post('/stock/transfer')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({
          product_id: productId,
          from_warehouse_id: fromWarehouse,
          to_warehouse_id: toWarehouse,
          quantity: 5,
          notes: 'Transfer for retail display',
        })
        .expect(201);

      expect(res.body.success).toBe(true);
    });
  });

  describe('GET /stock/alerts', () => {
    it('should return low stock products', () => {
      return request(app.getHttpServer())
        .get('/stock/alerts')
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200)
        .expect((res) => {
          expect(res.body.success).toBe(true);
          expect(Array.isArray(res.body.data)).toBe(true);
        });
    });
  });

  describe('Stock reservation flow', () => {
    it('should reserve and release stock', async () => {
      const productId = '00000000-0000-4000-c000-000000000003';
      const warehouseId = '00000000-0000-4000-d000-000000000001';

      // Reserve stock
      const reserveRes = await request(app.getHttpServer())
        .post('/stock/reservations')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({
          product_id: productId,
          warehouse_id: warehouseId,
          quantity: 3,
          reference_type: 'sale',
          reference_id: '00000000-0000-4000-e000-000000000001',
        })
        .expect(201);

      expect(reserveRes.body.success).toBe(true);
      const reservationId = reserveRes.body.data.id;

      // Release reservation
      const releaseRes = await request(app.getHttpServer())
        .post(`/stock/reservations/${reservationId}/release`)
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200);

      expect(releaseRes.body.success).toBe(true);
      expect(releaseRes.body.data.status).toBe('released');
    });
  });
});
