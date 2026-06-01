'use client';

import React from 'react';
import { Card } from '@/components/ui/Card';

const departments = [
  { id: '1', name: 'Engineering', manager: 'John Doe', employees: 12, children: [
    { id: '1a', name: 'Frontend', manager: 'Alice', employees: 4, children: [] },
    { id: '1b', name: 'Backend', manager: 'Bob', employees: 5, children: [] },
    { id: '1c', name: 'DevOps', manager: 'Charlie', employees: 3, children: [] },
  ]},
  { id: '2', name: 'Sales', manager: 'Jane Smith', employees: 8, children: [
    { id: '2a', name: 'Inside Sales', manager: 'Dave', employees: 4, children: [] },
    { id: '2b', name: 'Field Sales', manager: 'Eve', employees: 4, children: [] },
  ]},
  { id: '3', name: 'Operations', manager: 'Bob Wilson', employees: 15, children: [] },
  { id: '4', name: 'Finance', manager: 'Alice Brown', employees: 5, children: [] },
];

interface DeptNode { id: string; name: string; manager: string; employees: number; children: DeptNode[] }

function DeptCard({ dept, level = 0 }: { dept: DeptNode; level?: number }) {
  return (
    <div className={level > 0 ? 'ml-8 mt-3' : ''}>
      <div className="card !p-4 flex items-center justify-between">
        <div>
          <h3 className="font-semibold text-secondary-900 dark:text-secondary-100">{dept.name}</h3>
          <p className="text-xs text-secondary-500">Manager: {dept.manager}</p>
        </div>
        <div className="text-right">
          <p className="text-lg font-bold">{dept.employees}</p>
          <p className="text-xs text-secondary-500">employees</p>
        </div>
      </div>
      {dept.children.map((child) => <DeptCard key={child.id} dept={child} level={level + 1} />)}
    </div>
  );
}

export default function DepartmentsPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-secondary-900 dark:text-secondary-100">Departments</h1>
        <button className="btn-primary">Add Department</button>
      </div>
      <div className="space-y-4">
        {departments.map((dept) => <DeptCard key={dept.id} dept={dept} />)}
      </div>
    </div>
  );
}
