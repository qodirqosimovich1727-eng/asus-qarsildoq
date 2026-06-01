import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { StockService } from '../../src/modules/warehouse/stock.service';
import { StockItemEntity } from '../../src/modules/warehouse/entities/stock-item.entity';
import { StockReservationEntity } from '../../src/modules/warehouse/entities/stock-reservation.entity';
import { InventoryMovementEntity } from '../../src/modules/warehouse/entities/inventory-movement.entity';

describe('StockService', () => {
  let service: StockService;
  let stockRepository: any;
  let reservationRepository: any;
  let movementRepository: any;

  const tenantId = 'tenant-uuid-1';
  const productId = 'product-uuid-1';
  const warehouseId = 'warehouse-uuid-1';

  beforeEach(async () => {
    stockRepository = {
      findOne: jest.fn(),
      find: jest.fn(),
      create: jest.fn(),
      save: jest.fn(),
      createQueryBuilder: jest.fn(() => ({
        where: jest.fn().mockReturnThis(),
        andWhere: jest.fn().mockReturnThis(),
        select: jest.fn().mockReturnThis(),
        getRawOne: jest.fn().mockResolvedValue({ total: '100' }),
        getMany: jest.fn().mockResolvedValue([]),
      })),
    };
    reservationRepository = {
      findOne: jest.fn(),
      find: jest.fn(),
      create: jest.fn(),
      save: jest.fn(),
      sum: jest.fn(),
      createQueryBuilder: jest.fn(() => ({
        where: jest.fn().mockReturnThis(),
        andWhere: jest.fn().mockReturnThis(),
        select: jest.fn().mockReturnThis(),
        getRawOne: jest.fn().mockResolvedValue({ total: '5' }),
      })),
    };
    movementRepository = {
      create: jest.fn(),
      save: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        StockService,
        { provide: getRepositoryToken(StockItemEntity), useValue: stockRepository },
        { provide: getRepositoryToken(StockReservationEntity), useValue: reservationRepository },
        { provide: getRepositoryToken(InventoryMovementEntity), useValue: movementRepository },
      ],
    }).compile();

    service = module.get<StockService>(StockService);
  });

  describe('getStockLevel', () => {
    it('should sum stock across all warehouses for a product', async () => {
      stockRepository.find.mockResolvedValue([
        { warehouse_id: 'wh-1', quantity: 50, reserved_quantity: 5 },
        { warehouse_id: 'wh-2', quantity: 30, reserved_quantity: 2 },
      ]);

      const result = await service.getStockLevel(tenantId, productId);

      expect(result.totalQuantity).toBe(80);
      expect(result.totalReserved).toBe(7);
      expect(result.totalAvailable).toBe(73);
    });
  });

  describe('reserveStock', () => {
    it('should decrease available quantity and track reservation', async () => {
      stockRepository.findOne.mockResolvedValue({
        id: 'stock-item-1',
        product_id: productId,
        warehouse_id: warehouseId,
        quantity: 50,
        reserved_quantity: 5,
      });

      reservationRepository.create.mockReturnValue({
        product_id: productId,
        warehouse_id: warehouseId,
        quantity: 10,
        status: 'active',
      });
      reservationRepository.save.mockResolvedValue({
        id: 'reservation-1',
        product_id: productId,
        warehouse_id: warehouseId,
        quantity: 10,
        status: 'active',
      });
      stockRepository.save.mockResolvedValue({});

      const result = await service.reserveStock(tenantId, {
        product_id: productId,
        warehouse_id: warehouseId,
        quantity: 10,
        reference_type: 'sale',
        reference_id: 'sale-uuid-1',
      });

      expect(result.status).toBe('active');
      expect(stockRepository.save).toHaveBeenCalledWith(
        expect.objectContaining({ reserved_quantity: 15 }),
      );
    });
  });

  describe('releaseReservation', () => {
    it('should restore available quantity when releasing', async () => {
      const reservation = {
        id: 'reservation-1',
        product_id: productId,
        warehouse_id: warehouseId,
        quantity: 10,
        status: 'active',
      };

      reservationRepository.findOne.mockResolvedValue(reservation);
      stockRepository.findOne.mockResolvedValue({
        id: 'stock-item-1',
        quantity: 50,
        reserved_quantity: 15,
      });
      reservationRepository.save.mockResolvedValue({ ...reservation, status: 'released' });
      stockRepository.save.mockResolvedValue({});

      const result = await service.releaseReservation(tenantId, 'reservation-1');

      expect(result.status).toBe('released');
      expect(stockRepository.save).toHaveBeenCalledWith(
        expect.objectContaining({ reserved_quantity: 5 }),
      );
    });
  });

  describe('checkAvailability', () => {
    it('should account for reservations when checking availability', async () => {
      stockRepository.findOne.mockResolvedValue({
        id: 'stock-item-1',
        quantity: 50,
        reserved_quantity: 15,
      });

      const result = await service.checkAvailability(tenantId, productId, warehouseId);

      expect(result.quantity).toBe(50);
      expect(result.reserved).toBe(15);
      expect(result.available).toBe(35);
    });
  });
});
