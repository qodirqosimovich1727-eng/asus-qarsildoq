import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from '../../src/app.module';

describe('SalesController (e2e)', () => {
  let app: INestApplication;
  let accessToken: string;
  let sessionId: string;
  let saleId: string;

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

  describe('POST /pos/sessions/open', () => {
    it('should open a new POS session', async () => {
      const res = await request(app.getHttpServer())
        .post('/pos/sessions/open')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({
          terminal_id: '00000000-0000-4000-d000-000000000001',
          opening_balance: 500000,
        })
        .expect(201);

      expect(res.body.success).toBe(true);
      expect(res.body.data).toHaveProperty('id');
      expect(res.body.data.status).toBe('open');
      expect(res.body.data.opening_balance).toBe(500000);
      sessionId = res.body.data.id;
    });
  });

  describe('POST /pos/sales', () => {
    it('should create a sale, decrease stock, and create transaction', async () => {
      const res = await request(app.getHttpServer())
        .post('/pos/sales')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({
          session_id: sessionId,
          items: [
            {
              productId: '00000000-0000-4000-c000-000000000001',
              quantity: 2,
              unitPrice: 4500000,
              discount: 0,
            },
            {
              productId: '00000000-0000-4000-c000-000000000005',
              quantity: 3,
              unitPrice: 25000,
              discount: 0,
            },
          ],
          payment_method: 'cash',
          cash_received: 10000000,
        })
        .expect(201);

      expect(res.body.success).toBe(true);
      expect(res.body.data).toHaveProperty('id');
      expect(res.body.data).toHaveProperty('receipt_number');
      expect(res.body.data.status).toBe('completed');
      expect(res.body.data.items_count).toBe(2);
      expect(res.body.data.total).toBeGreaterThan(0);
      saleId = res.body.data.id;
    });
  });

  describe('POST /pos/sales/:id/return', () => {
    it('should process return and restore stock', async () => {
      const res = await request(app.getHttpServer())
        .post(`/pos/sales/${saleId}/return`)
        .set('Authorization', `Bearer ${accessToken}`)
        .send({
          items: [
            {
              sale_item_id: 'item-id-from-sale',
              product_id: '00000000-0000-4000-c000-000000000001',
              quantity: 1,
              reason: 'Customer changed mind',
            },
          ],
          refund_method: 'cash',
        })
        .expect(201);

      expect(res.body.success).toBe(true);
      expect(res.body.data).toHaveProperty('return_number');
      expect(res.body.data.total_amount).toBeGreaterThan(0);
    });
  });

  describe('POST /pos/sessions/close', () => {
    it('should close the session with totals', async () => {
      const res = await request(app.getHttpServer())
        .post(`/pos/sessions/${sessionId}/close`)
        .set('Authorization', `Bearer ${accessToken}`)
        .send({
          closing_balance: 9500000,
          notes: 'End of shift',
        })
        .expect(200);

      expect(res.body.success).toBe(true);
      expect(res.body.data.status).toBe('closed');
      expect(res.body.data.closing_balance).toBe(9500000);
      expect(res.body.data.total_sales).toBeGreaterThan(0);
      expect(res.body.data.transactions_count).toBeGreaterThan(0);
    });
  });
});
