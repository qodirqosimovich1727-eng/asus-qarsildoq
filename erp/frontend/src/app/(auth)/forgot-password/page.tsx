'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useAuth } from '@/lib/hooks/useAuth';
import { FormField } from '@/components/ui/FormField';

const forgotSchema = z.object({
  email: z.string().email('Please enter a valid email'),
});

type ForgotFormData = z.infer<typeof forgotSchema>;

export default function ForgotPasswordPage() {
  const { forgotPassword } = useAuth();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [sent, setSent] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ForgotFormData>({
    resolver: zodResolver(forgotSchema),
  });

  const onSubmit = async (data: ForgotFormData) => {
    setIsSubmitting(true);
    try {
      await forgotPassword(data.email);
      setSent(true);
    } catch {
      setSent(true);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (sent) {
    return (
      <div className="text-center">
        <div className="text-4xl mb-4">✉️</div>
        <h2 className="text-2xl font-bold text-secondary-900 dark:text-secondary-100 mb-2">
          Check your email
        </h2>
        <p className="text-sm text-secondary-500 dark:text-secondary-400 mb-6">
          If an account with that email exists, we sent a password reset link.
        </p>
        <Link href="/login" className="btn-primary inline-block">
          Back to Login
        </Link>
      </div>
    );
  }

  return (
    <div>
      <h2 className="text-2xl font-bold text-secondary-900 dark:text-secondary-100 mb-2">
        Forgot password?
      </h2>
      <p className="text-sm text-secondary-500 dark:text-secondary-400 mb-6">
        Enter your email and we will send you a reset link.
      </p>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <FormField label="Email" name="email" error={errors.email?.message} required>
          <input
            {...register('email')}
            type="email"
            id="email"
            placeholder="you@company.com"
            className="input-field"
          />
        </FormField>

        <button type="submit" disabled={isSubmitting} className="btn-primary w-full py-2.5">
          {isSubmitting ? 'Sending...' : 'Send Reset Link'}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-secondary-500 dark:text-secondary-400">
        <Link href="/login" className="font-medium text-primary-600 hover:text-primary-700 dark:text-primary-400">
          Back to login
        </Link>
      </p>
    </div>
  );
}
