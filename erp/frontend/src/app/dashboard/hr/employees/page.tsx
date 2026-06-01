'use client';

import React, { useState } from 'react';
import { DataTable } from '@/components/ui/DataTable';
import { Badge } from '@/components/ui/Badge';
import { SearchInput } from '@/components/ui/SearchInput';

const mockEmployees = [
  { id: '1', firstName: 'John', lastName: 'Doe', email: 'john@company.com', position: 'Software Engineer', departmentName: 'Engineering', status: 'active', hireDate: '2022-03-15' },
  { id: '2', firstName: 'Jane', lastName: 'Smith', email: 'jane@company.com', position: 'Sales Manager', departmentName: 'Sales', status: 'active', hireDate: '2021-08-01' },
  { id: '3', firstName: 'Bob', lastName: 'Wilson', email: 'bob@company.com', position: 'Warehouse Lead', departmentName: 'Operations', status: 'on_leave', hireDate: '2023-01-10' },
  { id: '4', firstName: 'Alice', lastName: 'Brown', email: 'alice@company.com', position: 'Accountant', departmentName: 'Finance', status: 'active', hireDate: '2022-11-20' },
];

export default function EmployeesPage() {
  const [search, setSearch] = useState('');
  const [deptFilter, setDeptFilter] = useState('all');

  const filtered = mockEmployees.filter((e) => {
    const name = `${e.firstName} ${e.lastName}`.toLowerCase();
    if (search && !name.includes(search.toLowerCase())) return false;
    if (deptFilter !== 'all' && e.departmentName !== deptFilter) return false;
    return true;
  });

  const columns = [
    {
      key: 'firstName',
      label: 'Name',
      render: (_: unknown, row: Record<string, unknown>) => (
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-primary-600 flex items-center justify-center text-white text-xs font-bold">
            {String(row.firstName)[0]}{String(row.lastName)[0]}
          </div>
          <div><p className="font-medium">{row.firstName} {row.lastName}</p><p className="text-xs text-secondary-500">{row.email}</p></div>
        </div>
      ),
    },
    { key: 'position', label: 'Position' },
    { key: 'departmentName', label: 'Department' },
    { key: 'status', label: 'Status', render: (v: unknown) => <Badge variant={v === 'active' ? 'success' : v === 'on_leave' ? 'warning' : 'danger'}>{String(v).replace('_', ' ')}</Badge> },
    { key: 'hireDate', label: 'Hire Date', sortable: true },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-secondary-900 dark:text-secondary-100">Employees</h1>
        <button className="btn-primary">Add Employee</button>
      </div>

      <div className="flex flex-wrap gap-3">
        <SearchInput value={search} onChange={setSearch} placeholder="Search employees..." className="w-64" />
        <select value={deptFilter} onChange={(e) => setDeptFilter(e.target.value)} className="input-field !w-auto">
          <option value="all">All Departments</option>
          <option value="Engineering">Engineering</option>
          <option value="Sales">Sales</option>
          <option value="Operations">Operations</option>
          <option value="Finance">Finance</option>
        </select>
      </div>

      <DataTable columns={columns} data={filtered} onRowClick={(row) => window.location.href = `/dashboard/hr/employees/${row.id}`} />
    </div>
  );
}
