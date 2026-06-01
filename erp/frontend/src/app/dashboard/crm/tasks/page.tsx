'use client';

import React, { useState } from 'react';
import { DataTable } from '@/components/ui/DataTable';
import { Badge } from '@/components/ui/Badge';

const mockTasks = [
  { id: '1', title: 'Follow up with Tech Corp', assigneeName: 'John Doe', priority: 'high', status: 'todo', dueDate: '2024-01-16', relatedTo: 'Tech Corp' },
  { id: '2', title: 'Send proposal to Innovation Hub', assigneeName: 'Jane Smith', priority: 'urgent', status: 'in_progress', dueDate: '2024-01-15', relatedTo: 'Innovation Hub' },
  { id: '3', title: 'Schedule demo with Global Trade', assigneeName: 'Bob Wilson', priority: 'medium', status: 'todo', dueDate: '2024-01-18', relatedTo: 'Global Trade' },
  { id: '4', title: 'Update CRM contacts', assigneeName: 'John Doe', priority: 'low', status: 'completed', dueDate: '2024-01-14', relatedTo: null },
];

export default function TasksPage() {
  const [statusFilter, setStatusFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');

  const filtered = mockTasks.filter((t) => {
    if (statusFilter !== 'all' && t.status !== statusFilter) return false;
    if (priorityFilter !== 'all' && t.priority !== priorityFilter) return false;
    return true;
  });

  const priorityVariant = (p: string) => {
    switch (p) { case 'urgent': return 'danger'; case 'high': return 'warning'; case 'medium': return 'info'; default: return 'default'; }
  };

  const statusVariant = (s: string) => {
    switch (s) { case 'completed': return 'success'; case 'in_progress': return 'info'; default: return 'default'; }
  };

  const columns = [
    { key: 'title', label: 'Task', sortable: true },
    { key: 'assigneeName', label: 'Assigned To' },
    { key: 'priority', label: 'Priority', render: (v: unknown) => <Badge variant={priorityVariant(String(v))}>{String(v)}</Badge> },
    { key: 'status', label: 'Status', render: (v: unknown) => <Badge variant={statusVariant(String(v))}>{String(v).replace('_', ' ')}</Badge> },
    { key: 'dueDate', label: 'Due Date', sortable: true },
    { key: 'relatedTo', label: 'Related To', render: (v: unknown) => String(v || '-') },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-secondary-900 dark:text-secondary-100">Tasks</h1>
        <button className="btn-primary">Add Task</button>
      </div>

      <div className="flex gap-3">
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="input-field !w-auto">
          <option value="all">All Status</option>
          <option value="todo">To Do</option>
          <option value="in_progress">In Progress</option>
          <option value="completed">Completed</option>
        </select>
        <select value={priorityFilter} onChange={(e) => setPriorityFilter(e.target.value)} className="input-field !w-auto">
          <option value="all">All Priority</option>
          <option value="urgent">Urgent</option>
          <option value="high">High</option>
          <option value="medium">Medium</option>
          <option value="low">Low</option>
        </select>
      </div>

      <DataTable columns={columns} data={filtered} />
    </div>
  );
}
