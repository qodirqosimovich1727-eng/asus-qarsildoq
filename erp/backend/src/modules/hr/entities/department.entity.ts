import {
  Entity,
  Column,
  ManyToOne,
  OneToMany,
  JoinColumn,
  Index,
} from 'typeorm';
import { BaseEntity } from '../../../database/base.entity';

@Entity('departments')
@Index(['tenant_id', 'code'], { unique: true })
export class DepartmentEntity extends BaseEntity {
  @Column({ type: 'varchar', length: 200 })
  name: string;

  @Column({ type: 'varchar', length: 50 })
  code: string;

  @Column({ type: 'uuid', name: 'parent_id', nullable: true })
  parent_id: string | null;

  @ManyToOne(() => DepartmentEntity, (dept) => dept.children, {
    nullable: true,
    onDelete: 'SET NULL',
  })
  @JoinColumn({ name: 'parent_id' })
  parent: DepartmentEntity | null;

  @OneToMany(() => DepartmentEntity, (dept) => dept.parent)
  children: DepartmentEntity[];

  @Column({ type: 'uuid', name: 'manager_id', nullable: true })
  manager_id: string | null;

  @Column({ type: 'text', nullable: true })
  description: string | null;

  @Column({ type: 'boolean', default: true })
  is_active: boolean;
}
