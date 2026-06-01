import {
  Entity,
  Column,
  ManyToOne,
  OneToMany,
  JoinColumn,
  Index,
} from 'typeorm';
import { BaseEntity } from '../../../database/base.entity';

export enum CategoryType {
  INCOME = 'income',
  EXPENSE = 'expense',
}

@Entity('transaction_categories')
@Index(['tenant_id', 'type'])
export class TransactionCategoryEntity extends BaseEntity {
  @Column({ type: 'varchar', length: 200 })
  name: string;

  @Column({ type: 'enum', enum: CategoryType })
  type: CategoryType;

  @Column({ type: 'uuid', name: 'parent_id', nullable: true })
  parent_id: string | null;

  @ManyToOne(() => TransactionCategoryEntity, (cat) => cat.children, {
    nullable: true,
    onDelete: 'SET NULL',
  })
  @JoinColumn({ name: 'parent_id' })
  parent: TransactionCategoryEntity | null;

  @OneToMany(() => TransactionCategoryEntity, (cat) => cat.parent)
  children: TransactionCategoryEntity[];

  @Column({ type: 'varchar', length: 50, nullable: true })
  icon: string | null;

  @Column({ type: 'varchar', length: 20, nullable: true })
  color: string | null;

  @Column({ type: 'boolean', default: false })
  is_system: boolean;

  @Column({ type: 'int', default: 0 })
  sort_order: number;
}
