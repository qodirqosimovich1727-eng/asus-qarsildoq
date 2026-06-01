export enum ProductionStatus {
  PLANNED = 'planned',
  MATERIALS_RESERVED = 'materials_reserved',
  IN_PROGRESS = 'in_progress',
  QUALITY_CHECK = 'quality_check',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled',
}

export enum ProductionPriority {
  LOW = 'low',
  MEDIUM = 'medium',
  HIGH = 'high',
  URGENT = 'urgent',
}

export interface BillOfMaterials {
  id: string;
  tenant_id: string;
  product_id: string;
  name: string;
  version: string;
  output_quantity: number;
  estimated_time_minutes: number;
  estimated_cost: number;
  notes: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface BomComponent {
  id: string;
  bom_id: string;
  material_id: string;
  quantity: number;
  unit: string;
  waste_percentage: number;
  is_optional: boolean;
  notes: string | null;
}

export interface ProductionOrder {
  id: string;
  tenant_id: string;
  order_number: string;
  bom_id: string;
  product_id: string;
  quantity_planned: number;
  quantity_produced: number;
  status: ProductionStatus;
  priority: ProductionPriority;
  planned_start_date: string | null;
  planned_end_date: string | null;
  actual_start_date: string | null;
  actual_end_date: string | null;
  warehouse_id: string | null;
  estimated_cost: number;
  actual_cost: number;
  notes: string | null;
  assigned_to: string | null;
  created_at: string;
  updated_at: string;
}

export interface ProductionStage {
  id: string;
  tenant_id: string;
  production_order_id: string;
  name: string;
  sequence: number;
  status: 'pending' | 'in_progress' | 'completed' | 'skipped';
  started_at: string | null;
  completed_at: string | null;
  assigned_to: string | null;
  notes: string | null;
  duration_minutes: number | null;
}

export interface CreateBomDto {
  product_id: string;
  name: string;
  version?: string;
  output_quantity?: number;
  estimated_time_minutes?: number;
  notes?: string;
  components: {
    material_id: string;
    quantity: number;
    unit?: string;
    waste_percentage?: number;
    is_optional?: boolean;
  }[];
}

export interface CreateProductionOrderDto {
  bom_id: string;
  product_id: string;
  quantity_planned: number;
  priority?: ProductionPriority;
  planned_start_date?: string;
  planned_end_date?: string;
  warehouse_id?: string;
  assigned_to?: string;
  notes?: string;
}
