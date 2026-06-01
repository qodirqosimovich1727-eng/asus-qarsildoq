/**
 * Business calculation utilities for the ERP system.
 */

export type DiscountCalcType = 'percentage' | 'fixed';

/**
 * Calculates the discounted price.
 * @returns The final price after discount
 */
export function calculateDiscount(
  price: number,
  discountType: DiscountCalcType,
  discountValue: number,
): number {
  if (discountValue <= 0) return price;

  if (discountType === 'percentage') {
    const capped = Math.min(discountValue, 100);
    return price * (1 - capped / 100);
  }

  // Fixed discount
  return Math.max(0, price - discountValue);
}

/**
 * Calculates tax amount for a given amount and tax rate.
 * @param amount - Base amount before tax
 * @param taxRate - Tax rate as percentage (e.g., 12 for 12%)
 * @returns Tax amount
 */
export function calculateTax(amount: number, taxRate: number): number {
  if (taxRate <= 0) return 0;
  return amount * (taxRate / 100);
}

/**
 * Calculates profit from revenue and costs.
 */
export function calculateProfit(revenue: number, costs: number): number {
  return revenue - costs;
}

/**
 * Calculates profit margin as a percentage.
 * @returns Margin percentage (e.g., 25.5 for 25.5%)
 */
export function calculateMargin(sellingPrice: number, costPrice: number): number {
  if (sellingPrice === 0) return 0;
  return ((sellingPrice - costPrice) / sellingPrice) * 100;
}

/**
 * Calculates moving average for a data series.
 * @param data - Array of numeric values
 * @param period - Number of periods for the moving average
 * @returns Array of moving average values (shorter than input by period - 1)
 */
export function calculateMovingAverage(data: number[], period: number): number[] {
  if (!data || data.length < period || period <= 0) return [];

  const result: number[] = [];
  for (let i = period - 1; i < data.length; i++) {
    let sum = 0;
    for (let j = i - period + 1; j <= i; j++) {
      sum += data[j];
    }
    result.push(sum / period);
  }
  return result;
}

/**
 * Calculates growth rate between two values as a percentage.
 * @returns Growth rate percentage (e.g., 15.5 for 15.5% growth)
 */
export function calculateGrowthRate(current: number, previous: number): number {
  if (previous === 0) {
    return current > 0 ? 100 : 0;
  }
  return ((current - previous) / Math.abs(previous)) * 100;
}

/**
 * Calculates markup percentage.
 */
export function calculateMarkup(sellingPrice: number, costPrice: number): number {
  if (costPrice === 0) return 0;
  return ((sellingPrice - costPrice) / costPrice) * 100;
}

/**
 * Calculates total with items, discounts, and tax.
 */
export function calculateOrderTotal(
  items: { quantity: number; unitPrice: number; discount?: number }[],
  taxRate: number = 0,
  orderDiscount: number = 0,
): { subtotal: number; discountAmount: number; taxAmount: number; total: number } {
  const subtotal = items.reduce((sum, item) => {
    const itemTotal = item.quantity * item.unitPrice;
    const itemDiscount = item.discount || 0;
    return sum + (itemTotal - itemDiscount);
  }, 0);

  const discountAmount = orderDiscount;
  const taxableAmount = subtotal - discountAmount;
  const taxAmount = calculateTax(taxableAmount, taxRate);
  const total = taxableAmount + taxAmount;

  return { subtotal, discountAmount, taxAmount, total };
}
