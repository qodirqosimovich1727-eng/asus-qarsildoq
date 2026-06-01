'use client';

import React from 'react';
import { Card } from '@/components/ui/Card';
import { FormField } from '@/components/ui/FormField';

export default function ProfileSettingsPage() {
  return (
    <div className="space-y-6 max-w-3xl">
      <h1 className="text-2xl font-bold text-secondary-900 dark:text-secondary-100">Profile Settings</h1>

      <Card title="Personal Information">
        <div className="grid grid-cols-2 gap-4">
          <FormField label="First Name" name="firstName"><input defaultValue="John" className="input-field" /></FormField>
          <FormField label="Last Name" name="lastName"><input defaultValue="Doe" className="input-field" /></FormField>
          <FormField label="Email" name="email"><input type="email" defaultValue="john@company.com" className="input-field" /></FormField>
          <FormField label="Phone" name="phone"><input type="tel" defaultValue="+998901234567" className="input-field" /></FormField>
        </div>
        <div className="mt-4 flex justify-end"><button className="btn-primary">Save Changes</button></div>
      </Card>

      <Card title="Avatar">
        <div className="flex items-center gap-4">
          <div className="w-20 h-20 rounded-full bg-primary-600 flex items-center justify-center text-white text-2xl font-bold">JD</div>
          <div>
            <button className="btn-secondary text-sm">Change Avatar</button>
            <p className="text-xs text-secondary-500 mt-1">JPG, PNG. Max 2MB.</p>
          </div>
        </div>
      </Card>

      <Card title="Change Password">
        <div className="space-y-4 max-w-sm">
          <FormField label="Current Password" name="currentPassword"><input type="password" className="input-field" /></FormField>
          <FormField label="New Password" name="newPassword"><input type="password" className="input-field" /></FormField>
          <FormField label="Confirm New Password" name="confirmPassword"><input type="password" className="input-field" /></FormField>
          <button className="btn-primary">Update Password</button>
        </div>
      </Card>
    </div>
  );
}
