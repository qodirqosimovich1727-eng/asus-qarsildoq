'use client';

import React from 'react';
import { Card } from '@/components/ui/Card';
import { FormField } from '@/components/ui/FormField';

export default function CompanySettingsPage() {
  return (
    <div className="space-y-6 max-w-3xl">
      <h1 className="text-2xl font-bold text-secondary-900 dark:text-secondary-100">Company Settings</h1>

      <Card title="Company Information">
        <div className="grid grid-cols-2 gap-4">
          <FormField label="Company Name" name="companyName"><input defaultValue="Acme Corp" className="input-field" /></FormField>
          <FormField label="Legal Name" name="legalName"><input defaultValue="Acme Corporation LLC" className="input-field" /></FormField>
          <FormField label="Tax ID" name="taxId"><input defaultValue="12345678" className="input-field" /></FormField>
          <FormField label="Phone" name="phone"><input defaultValue="+998712345678" className="input-field" /></FormField>
          <div className="col-span-2">
            <FormField label="Address" name="address"><textarea defaultValue="123 Business District, Tashkent, Uzbekistan" className="input-field" rows={2} /></FormField>
          </div>
        </div>
        <div className="mt-4 flex justify-end"><button className="btn-primary">Save</button></div>
      </Card>

      <Card title="Logo">
        <div className="flex items-center gap-4">
          <div className="w-20 h-20 border-2 border-dashed rounded-lg flex items-center justify-center text-secondary-400 dark:border-secondary-600">Logo</div>
          <button className="btn-secondary text-sm">Upload Logo</button>
        </div>
      </Card>

      <Card title="Regional Settings">
        <div className="grid grid-cols-2 gap-4">
          <FormField label="Currency" name="currency">
            <select className="input-field"><option>USD ($)</option><option>UZS (sum)</option><option>EUR (E)</option></select>
          </FormField>
          <FormField label="Timezone" name="timezone">
            <select className="input-field"><option>Asia/Tashkent (UTC+5)</option><option>UTC</option><option>Europe/London</option></select>
          </FormField>
          <FormField label="Date Format" name="dateFormat">
            <select className="input-field"><option>YYYY-MM-DD</option><option>DD/MM/YYYY</option><option>MM/DD/YYYY</option></select>
          </FormField>
          <FormField label="Default Tax Rate (%)" name="taxRate">
            <input type="number" defaultValue={12} className="input-field" />
          </FormField>
        </div>
        <div className="mt-4 flex justify-end"><button className="btn-primary">Save</button></div>
      </Card>
    </div>
  );
}
