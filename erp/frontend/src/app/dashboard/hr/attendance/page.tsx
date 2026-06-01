'use client';

import React, { useState } from 'react';
import { DataTable } from '@/components/ui/DataTable';
import { Badge } from '@/components/ui/Badge';

const mockAttendance = [
  { id: '1', employeeName: 'John Doe', date: '2024-01-15', checkIn: '09:00', checkOut: '18:00', workHours: 9, status: 'present' },
  { id: '2', employeeName: 'Jane Smith', date: '2024-01-15', checkIn: '09:15', checkOut: '17:30', workHours: 8.25, status: 'late' },
  { id: '3', employeeName: 'Bob Wilson', date: '2024-01-15', checkIn: null, checkOut: null, workHours: 0, status: 'on_leave' },
  { id: '4', employeeName: 'Alice Brown', date: '2024-01-15', checkIn: '08:45', checkOut: '17:45', workHours: 9, status: 'present' },
];

export default function AttendancePage() {
  const [dateFilter, setDateFilter] = useState('2024-01-15');

  const statusVariant = (s: string) => { switch (s) { case 'present': return 'success'; case 'late': return 'warning'; case 'absent': return 'danger'; default: return 'default'; } };

  const columns = [
    { key: 'employeeName', label: 'Employee', sortable: true },
    { key: 'date', label: 'Date' },
    { key: 'checkIn', label: 'Check In', render: (v: unknown) => String(v || '-') },
    { key: 'checkOut', label: 'Check Out', render: (v: unknown) => String(v || '-') },
    { key: 'workHours', label: 'Hours', render: (v: unknown) => Number(v) > 0 ? `${v}h` : '-' },
    { key: 'status', label: 'Status', render: (v: unknown) => <Badge variant={statusVariant(String(v))}>{String(v).replace('_', ' ')}</Badge> },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-secondary-900 dark:text-secondary-100">Attendance</h1>
        <input type="date" value={dateFilter} onChange={(e) => setDateFilter(e.target.value)} className="input-field !w-auto" />
      </div>
      <DataTable columns={columns} data={mockAttendance} />
    </div>
  );
}
