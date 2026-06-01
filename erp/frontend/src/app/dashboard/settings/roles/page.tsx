'use client';

import React, { useState } from 'react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Modal } from '@/components/ui/Modal';

const mockRoles = [
  { id: '1', name: 'Admin', description: 'Full access to all features', isSystem: true, usersCount: 2 },
  { id: '2', name: 'Manager', description: 'Manage operations and view reports', isSystem: true, usersCount: 5 },
  { id: '3', name: 'Cashier', description: 'POS and sales operations only', isSystem: true, usersCount: 8 },
  { id: '4', name: 'Warehouse Manager', description: 'Inventory and warehouse management', isSystem: false, usersCount: 3 },
  { id: '5', name: 'Accountant', description: 'Finance module access', isSystem: false, usersCount: 2 },
];

const resources = ['products', 'warehouse', 'pos', 'crm', 'finance', 'purchasing', 'manufacturing', 'hr', 'analytics', 'settings'];
const actions = ['read', 'create', 'update', 'delete'];

export default function RolesSettingsPage() {
  const [showEditor, setShowEditor] = useState(false);
  const [selectedRole, setSelectedRole] = useState<string | null>(null);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-secondary-900 dark:text-secondary-100">Roles & Permissions</h1>
        <button onClick={() => { setSelectedRole(null); setShowEditor(true); }} className="btn-primary">Create Role</button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {mockRoles.map((role) => (
          <Card key={role.id}>
            <div className="flex items-start justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-semibold text-secondary-900 dark:text-secondary-100">{role.name}</h3>
                  {role.isSystem && <Badge>System</Badge>}
                </div>
                <p className="text-sm text-secondary-500 mt-1">{role.description}</p>
                <p className="text-xs text-secondary-400 mt-2">{role.usersCount} users</p>
              </div>
              <button onClick={() => { setSelectedRole(role.id); setShowEditor(true); }} className="btn-ghost text-sm">Edit</button>
            </div>
          </Card>
        ))}
      </div>

      <Modal isOpen={showEditor} onClose={() => setShowEditor(false)} title={selectedRole ? 'Edit Role' : 'Create Role'} size="xl">
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div><label className="block text-sm font-medium mb-1.5">Role Name</label><input className="input-field" placeholder="e.g., Sales Manager" /></div>
            <div><label className="block text-sm font-medium mb-1.5">Description</label><input className="input-field" placeholder="Brief description" /></div>
          </div>

          <div>
            <h4 className="font-medium mb-3">Permission Matrix</h4>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b dark:border-secondary-700">
                    <th className="text-left py-2 pr-4">Resource</th>
                    {actions.map((action) => (
                      <th key={action} className="text-center py-2 px-3 capitalize">{action}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {resources.map((resource) => (
                    <tr key={resource} className="border-b dark:border-secondary-700">
                      <td className="py-2 pr-4 capitalize font-medium">{resource}</td>
                      {actions.map((action) => (
                        <td key={action} className="text-center py-2 px-3">
                          <input type="checkbox" className="rounded border-secondary-300" defaultChecked={resource === 'pos'} />
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="flex justify-end gap-2">
            <button onClick={() => setShowEditor(false)} className="btn-ghost">Cancel</button>
            <button className="btn-primary">Save Role</button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
