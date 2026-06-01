/**
 * Application-wide error codes organized by module.
 * Format: MODULE_XXX where XXX is a sequential number.
 */

export const ERROR_CODES = {
  // Authentication errors (AUTH_001 - AUTH_020)
  AUTH_001: { code: 'AUTH_001', message: 'Invalid credentials' },
  AUTH_002: { code: 'AUTH_002', message: 'Account is locked' },
  AUTH_003: { code: 'AUTH_003', message: 'Account is inactive' },
  AUTH_004: { code: 'AUTH_004', message: 'Token expired' },
  AUTH_005: { code: 'AUTH_005', message: 'Invalid token' },
  AUTH_006: { code: 'AUTH_006', message: 'Refresh token expired' },
  AUTH_007: { code: 'AUTH_007', message: 'Email already registered' },
  AUTH_008: { code: 'AUTH_008', message: 'Password too weak' },
  AUTH_009: { code: 'AUTH_009', message: 'Email not verified' },
  AUTH_010: { code: 'AUTH_010', message: 'Too many login attempts' },

  // Tenant errors (TNT_001 - TNT_010)
  TNT_001: { code: 'TNT_001', message: 'Tenant not found' },
  TNT_002: { code: 'TNT_002', message: 'Tenant suspended' },
  TNT_003: { code: 'TNT_003', message: 'Tenant slug already taken' },
  TNT_004: { code: 'TNT_004', message: 'Plan limit reached' },
  TNT_005: { code: 'TNT_005', message: 'Trial expired' },

  // User errors (USR_001 - USR_010)
  USR_001: { code: 'USR_001', message: 'User not found' },
  USR_002: { code: 'USR_002', message: 'Email already exists in tenant' },
  USR_003: { code: 'USR_003', message: 'Cannot delete own account' },
  USR_004: { code: 'USR_004', message: 'Insufficient permissions' },
  USR_005: { code: 'USR_005', message: 'User limit reached for tenant' },

  // Product errors (PRD_001 - PRD_010)
  PRD_001: { code: 'PRD_001', message: 'Product not found' },
  PRD_002: { code: 'PRD_002', message: 'SKU already exists' },
  PRD_003: { code: 'PRD_003', message: 'Barcode already exists' },
  PRD_004: { code: 'PRD_004', message: 'Category not found' },
  PRD_005: { code: 'PRD_005', message: 'Cannot delete product with stock' },
  PRD_006: { code: 'PRD_006', message: 'Product limit reached for tenant' },

  // Warehouse errors (WHS_001 - WHS_010)
  WHS_001: { code: 'WHS_001', message: 'Warehouse not found' },
  WHS_002: { code: 'WHS_002', message: 'Insufficient stock' },
  WHS_003: { code: 'WHS_003', message: 'Stock reservation failed' },
  WHS_004: { code: 'WHS_004', message: 'Invalid movement type' },
  WHS_005: { code: 'WHS_005', message: 'Cannot transfer to same warehouse' },
  WHS_006: { code: 'WHS_006', message: 'Reservation expired' },
  WHS_007: { code: 'WHS_007', message: 'Warehouse limit reached' },

  // POS/Sales errors (POS_001 - POS_010)
  POS_001: { code: 'POS_001', message: 'No active session' },
  POS_002: { code: 'POS_002', message: 'Session already open' },
  POS_003: { code: 'POS_003', message: 'Sale not found' },
  POS_004: { code: 'POS_004', message: 'Cannot return voided sale' },
  POS_005: { code: 'POS_005', message: 'Return amount exceeds sale total' },
  POS_006: { code: 'POS_006', message: 'Terminal not found' },
  POS_007: { code: 'POS_007', message: 'Terminal is inactive' },

  // CRM errors (CRM_001 - CRM_010)
  CRM_001: { code: 'CRM_001', message: 'Customer not found' },
  CRM_002: { code: 'CRM_002', message: 'Customer code already exists' },
  CRM_003: { code: 'CRM_003', message: 'Lead not found' },
  CRM_004: { code: 'CRM_004', message: 'Invalid stage transition' },
  CRM_005: { code: 'CRM_005', message: 'Insufficient loyalty points' },

  // Purchasing errors (PUR_001 - PUR_010)
  PUR_001: { code: 'PUR_001', message: 'Purchase order not found' },
  PUR_002: { code: 'PUR_002', message: 'Supplier not found' },
  PUR_003: { code: 'PUR_003', message: 'Cannot modify confirmed order' },
  PUR_004: { code: 'PUR_004', message: 'Receive quantity exceeds ordered' },
  PUR_005: { code: 'PUR_005', message: 'Order already fully received' },

  // Finance errors (FIN_001 - FIN_010)
  FIN_001: { code: 'FIN_001', message: 'Account not found' },
  FIN_002: { code: 'FIN_002', message: 'Insufficient balance' },
  FIN_003: { code: 'FIN_003', message: 'Transaction not found' },
  FIN_004: { code: 'FIN_004', message: 'Cannot delete account with balance' },
  FIN_005: { code: 'FIN_005', message: 'Debt not found' },
  FIN_006: { code: 'FIN_006', message: 'Payment exceeds remaining debt' },

  // Manufacturing errors (MFG_001 - MFG_010)
  MFG_001: { code: 'MFG_001', message: 'BOM not found' },
  MFG_002: { code: 'MFG_002', message: 'Production order not found' },
  MFG_003: { code: 'MFG_003', message: 'Insufficient materials' },
  MFG_004: { code: 'MFG_004', message: 'Invalid status transition' },
  MFG_005: { code: 'MFG_005', message: 'Cannot cancel started production' },

  // HR errors (HR_001 - HR_010)
  HR_001: { code: 'HR_001', message: 'Employee not found' },
  HR_002: { code: 'HR_002', message: 'Department not found' },
  HR_003: { code: 'HR_003', message: 'Attendance already recorded' },
  HR_004: { code: 'HR_004', message: 'Insufficient leave balance' },
  HR_005: { code: 'HR_005', message: 'Payroll already calculated for period' },

  // Integration errors (INT_001 - INT_010)
  INT_001: { code: 'INT_001', message: 'Integration not found' },
  INT_002: { code: 'INT_002', message: 'Connection failed' },
  INT_003: { code: 'INT_003', message: 'Sync in progress' },
  INT_004: { code: 'INT_004', message: 'API key invalid' },
  INT_005: { code: 'INT_005', message: 'Webhook delivery failed' },
  INT_006: { code: 'INT_006', message: 'Rate limit exceeded' },
  INT_007: { code: 'INT_007', message: 'Invalid webhook URL' },
  INT_008: { code: 'INT_008', message: 'Marketplace not supported' },
  INT_009: { code: 'INT_009', message: 'Sync conflict detected' },
  INT_010: { code: 'INT_010', message: 'API version deprecated' },

  // General errors
  GEN_001: { code: 'GEN_001', message: 'Validation failed' },
  GEN_002: { code: 'GEN_002', message: 'Resource not found' },
  GEN_003: { code: 'GEN_003', message: 'Unauthorized' },
  GEN_004: { code: 'GEN_004', message: 'Forbidden' },
  GEN_005: { code: 'GEN_005', message: 'Internal server error' },
  GEN_006: { code: 'GEN_006', message: 'Service unavailable' },
  GEN_007: { code: 'GEN_007', message: 'Rate limit exceeded' },
} as const;

export type ErrorCode = keyof typeof ERROR_CODES;
