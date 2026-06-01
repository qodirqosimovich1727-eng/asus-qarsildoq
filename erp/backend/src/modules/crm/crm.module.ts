import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CustomerEntity } from './entities/customer.entity';
import { CustomerInteractionEntity } from './entities/customer-interaction.entity';
import { LeadEntity } from './entities/lead.entity';
import { CrmTaskEntity } from './entities/task.entity';
import { LoyaltyTransactionEntity } from './entities/loyalty-transaction.entity';
import { CustomerService } from './customer.service';
import { LeadService } from './lead.service';
import { LoyaltyService } from './loyalty.service';
import { TaskService } from './task.service';
import { CrmController } from './crm.controller';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      CustomerEntity,
      CustomerInteractionEntity,
      LeadEntity,
      CrmTaskEntity,
      LoyaltyTransactionEntity,
    ]),
  ],
  controllers: [CrmController],
  providers: [CustomerService, LeadService, LoyaltyService, TaskService],
  exports: [CustomerService, LeadService, LoyaltyService, TaskService],
})
export class CrmModule {}
