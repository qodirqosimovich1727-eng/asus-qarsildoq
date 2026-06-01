'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useAuth } from '@/lib/hooks/useAuth';
import { FormField } from '@/components/ui/FormField';

const registerSchema = z
  .object({
    firstName: z.string().min(2, 'First name is required'),
    lastName: z.string().min(2, 'Last name is required'),
    email: z.string().email('Please enter a valid email'),
    phone: z.string().optional(),
    password: z.string().min(8, 'Password must be at least 8 characters'),
    confirmPassword: z.string(),
    companyName: z.string().min(2, 'Company name is required'),
    acceptTerms: z.literal(true, { errorMap: () => ({ message: 'You must accept the terms' }) }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

type RegisterFormData = z.infer<typeof registerSchema>;

export default function RegisterPage() {
  const { register: registerUser } = useAuth();
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
  });

  const password = watch('password', '');
  const getPasswordStrength = (pwd: string) => {
    let strength = 0;
    if (pwd.length >= 8) strength++;
    if (/[A-Z]/.test(pwd)) strength++;
    if (/[0-9]/.test(pwd)) strength++;
    if (/[^A-Za-z0-9]/.test(pwd)) strength++;
    return strength;
  };
  const strength = getPasswordStrength(password);
  const strengthLabels = ['Weak', 'Fair', 'Good', 'Strong'];
  const strengthColors = ['bg-danger-500', 'bg-warning-500', 'bg-primary-500', 'bg-success-500'];

  const onSubmit = async (data: RegisterFormData) => {
    setError('');
    setIsSubmitting(true);
    try {
      await registerUser(data);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Registration failed. Please try again.';
      setError(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div>
      <h2 className="text-2xl font-bold text-secondary-900 dark:text-secondary-100 mb-2">
        Create account
      </h2>
      <p className="text-sm text-secondary-500 dark:text-secondary-400 mb-6">
        Start your free trial today
      </p>

      {error && (
        <div className="mb-4 p-3 bg-danger-50 dark:bg-danger-900/20 border border-danger-200 dark:border-danger-800 rounded-lg text-sm text-danger-700 dark:text-danger-400">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <FormField label="First Name" name="firstName" error={errors.firstName?.message} required>
            <input {...register('firstName')} id="firstName" className="input-field" />
          </FormField>
          <FormField label="Last Name" name="lastName" error={errors.lastName?.message} required>
            <input {...register('lastName')} id="lastName" className="input-field" />
          </FormField>
        </div>

        <FormField label="Email" name="email" error={errors.email?.message} required>
          <input {...register('email')} type="email" id="email" className="input-field" />
        </FormField>

        <FormField label="Phone" name="phone" error={errors.phone?.message}>
          <input {...register('phone')} type="tel" id="phone" className="input-field" placeholder="+998" />
        </FormField>

        <FormField label="Company Name" name="companyName" error={errors.companyName?.message} required>
          <input {...register('companyName')} id="companyName" className="input-field" />
        </FormField>

        <FormField label="Password" name="password" error={errors.password?.message} required>
          <input {...register('password')} type="password" id="password" className="input-field" />
          {password && (
            <div className="mt-2">
              <div className="flex gap-1">
                {[0, 1, 2, 3].map((i) => (
                  <div key={i} className={`h-1 flex-1 rounded ${i < strength ? strengthColors[strength - 1] : 'bg-secondary-200'}`} />
                ))}
              </div>
              <p className="text-xs mt-1 text-secondary-500">{strengthLabels[strength - 1] || 'Too short'}</p>
            </div>
          )}
        </FormField>

        <FormField label="Confirm Password" name="confirmPassword" error={errors.confirmPassword?.message} required>
          <input {...register('confirmPassword')} type="password" id="confirmPassword" className="input-field" />
        </FormField>

        <div>
          <label className="flex items-start gap-2 text-sm">
            <input {...register('acceptTerms')} type="checkbox" className="rounded border-secondary-300 mt-0.5" />
            <span className="text-secondary-600 dark:text-secondary-400">
              I agree to the Terms of Service and Privacy Policy
            </span>
          </label>
          {errors.acceptTerms && (
            <p className="text-xs text-danger-600 mt-1">{errors.acceptTerms.message}</p>
          )}
        </div>

        <button type="submit" disabled={isSubmitting} className="btn-primary w-full py-2.5">
          {isSubmitting ? 'Creating account...' : 'Create Account'}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-secondary-500 dark:text-secondary-400">
        Already have an account?{' '}
        <Link href="/login" className="font-medium text-primary-600 hover:text-primary-700 dark:text-primary-400">
          Sign in
        </Link>
      </p>
    </div>
  );
}
