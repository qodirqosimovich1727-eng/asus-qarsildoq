'use client';

import React from 'react';
import Link from 'next/link';

const sections = [
  { title: 'Profile', description: 'Update your personal information and password', href: '/dashboard/settings/profile', icon: '👤' },
  { title: 'Company', description: 'Manage company details, logo, and tax settings', href: '/dashboard/settings/company', icon: '🏢' },
  { title: 'Billing', description: 'View subscription plan and payment history', href: '/dashboard/settings/billing', icon: '💳' },
  { title: 'Integrations', description: 'Connect third-party services and APIs', href: '/dashboard/settings/integrations', icon: '🔌' },
  { title: 'Roles & Permissions', description: 'Manage user roles and access control', href: '/dashboard/settings/roles', icon: '🔐' },
];

export default function SettingsPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-secondary-900 dark:text-secondary-100">Settings</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {sections.map((section) => (
          <Link key={section.href} href={section.href} className="card hover:shadow-lg transition-shadow group">
            <div className="text-3xl mb-3">{section.icon}</div>
            <h3 className="font-semibold text-secondary-900 dark:text-secondary-100 group-hover:text-primary-600 transition-colors">{section.title}</h3>
            <p className="text-sm text-secondary-500 mt-1">{section.description}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
