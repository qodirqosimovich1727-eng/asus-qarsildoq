'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Card } from '@/components/ui/Card';
import { FormField } from '@/components/ui/FormField';

const productSchema = z.object({
  name: z.string().min(2, 'Name is required'),
  sku: z.string().min(1, 'SKU is required'),
  barcode: z.string().optional(),
  description: z.string().optional(),
  categoryId: z.string().optional(),
  unit: z.string().min(1, 'Unit is required'),
  price: z.coerce.number().min(0, 'Price must be positive'),
  costPrice: z.coerce.number().min(0, 'Cost price must be positive'),
  taxRate: z.coerce.number().min(0).max(100).optional(),
  minStock: z.coerce.number().min(0).optional(),
  maxStock: z.coerce.number().min(0).optional(),
});

type ProductFormData = z.infer<typeof productSchema>;

export default function NewProductPage() {
  const router = useRouter();
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ProductFormData>({
    resolver: zodResolver(productSchema),
    defaultValues: { unit: 'pcs', taxRate: 12 },
  });

  const onSubmit = async (data: ProductFormData) => {
    console.log('Creating product:', data);
    router.push('/dashboard/products');
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-secondary-900 dark:text-secondary-100">New Product</h1>
        <button onClick={() => router.back()} className="btn-ghost">Cancel</button>
      </div>

      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <Card title="Basic Information">
              <div className="grid grid-cols-2 gap-4">
                <FormField label="Name" name="name" error={errors.name?.message} required>
                  <input {...register('name')} id="name" className="input-field" />
                </FormField>
                <FormField label="SKU" name="sku" error={errors.sku?.message} required>
                  <input {...register('sku')} id="sku" className="input-field" />
                </FormField>
                <FormField label="Barcode" name="barcode" error={errors.barcode?.message}>
                  <input {...register('barcode')} id="barcode" className="input-field" />
                </FormField>
                <FormField label="Category" name="categoryId" error={errors.categoryId?.message}>
                  <select {...register('categoryId')} id="categoryId" className="input-field">
                    <option value="">Select category</option>
                    <option value="1">Electronics</option>
                    <option value="2">Hardware</option>
                    <option value="3">Supplies</option>
                  </select>
                </FormField>
                <FormField label="Unit" name="unit" error={errors.unit?.message} required>
                  <select {...register('unit')} id="unit" className="input-field">
                    <option value="pcs">Pieces</option>
                    <option value="kg">Kilograms</option>
                    <option value="l">Liters</option>
                    <option value="m">Meters</option>
                  </select>
                </FormField>
                <FormField label="Tax Rate (%)" name="taxRate" error={errors.taxRate?.message}>
                  <input {...register('taxRate')} type="number" step="0.1" id="taxRate" className="input-field" />
                </FormField>
                <div className="col-span-2">
                  <FormField label="Description" name="description" error={errors.description?.message}>
                    <textarea {...register('description')} id="description" className="input-field" rows={3} />
                  </FormField>
                </div>
              </div>
            </Card>

            <Card title="Images">
              <div className="border-2 border-dashed dark:border-secondary-600 rounded-lg p-8 text-center">
                <p className="text-secondary-500">Drag and drop images here or click to upload</p>
                <button type="button" className="btn-secondary mt-3 text-sm">Choose Files</button>
              </div>
            </Card>
          </div>

          <div className="space-y-6">
            <Card title="Pricing">
              <div className="space-y-4">
                <FormField label="Selling Price" name="price" error={errors.price?.message} required>
                  <input {...register('price')} type="number" step="0.01" id="price" className="input-field" />
                </FormField>
                <FormField label="Cost Price" name="costPrice" error={errors.costPrice?.message} required>
                  <input {...register('costPrice')} type="number" step="0.01" id="costPrice" className="input-field" />
                </FormField>
              </div>
            </Card>

            <Card title="Inventory">
              <div className="space-y-4">
                <FormField label="Min Stock Level" name="minStock" error={errors.minStock?.message}>
                  <input {...register('minStock')} type="number" id="minStock" className="input-field" />
                </FormField>
                <FormField label="Max Stock Level" name="maxStock" error={errors.maxStock?.message}>
                  <input {...register('maxStock')} type="number" id="maxStock" className="input-field" />
                </FormField>
              </div>
            </Card>

            <button type="submit" disabled={isSubmitting} className="btn-primary w-full py-2.5">
              {isSubmitting ? 'Creating...' : 'Create Product'}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
