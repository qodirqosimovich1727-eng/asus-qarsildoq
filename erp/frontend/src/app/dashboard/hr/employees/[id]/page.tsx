'use client';

import React, { useState } from 'react';
import { useParams } from 'next/navigation';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';

export default function EmployeeDetailPage() {
  const params = useParams();
  const [activeTab, setActiveTab] = useState<'info' | 'attendance' | 'payroll' | 'leaves'>('info');
  const tabs = ['info', 'attendance', 'payroll', 'leaves'] as const;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <div className="w-16 h-16 rounded-full bg-primary-600 flex items-center justify-center text-white text-xl font-bold">JD</div>
        <div>
          <h1 className="text-2xl font-bold text-secondary-900 dark:text-secondary-100">John Doe</h1>
          <p className="text-secondary-500">Software Engineer - Engineering</p>
          <Badge variant="success">Active</Badge>
        </div>
      </div>

      <div className="border-b dark:border-secondary-700">
        <nav className="flex gap-6">
          {tabs.map((tab) => (
            <button key={tab} onClick={() => setActiveTab(tab)} className={`pb-3 text-sm font-medium border-b-2 capitalize ${activeTab === tab ? 'border-primary-600 text-primary-600' : 'border-transparent text-secondary-500'}`}>{tab}</button>
          ))}
        </nav>
      </div>

      {activeTab === 'info' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card title="Personal Information">
            <div className="space-y-3 text-sm">
              <div className="flex justify-between"><span className="text-secondary-500">Email</span><span>john@company.com</span></div>
              <div className="flex justify-between"><span className="text-secondary-500">Phone</span><span>+998901234567</span></div>
              <div className="flex justify-between"><span className="text-secondary-500">Address</span><span>123 Main St</span></div>
              <div className="flex justify-between"><span className="text-secondary-500">Hire Date</span><span>2022-03-15</span></div>
            </div>
          </Card>
          <Card title="Employment Details">
            <div className="space-y-3 text-sm">
              <div className="flex justify-between"><span className="text-secondary-500">Position</span><span>Software Engineer</span></div>
              <div className="flex justify-between"><span className="text-secondary-500">Department</span><span>Engineering</span></div>
              <div className="flex justify-between"><span className="text-secondary-500">Salary</span><span>$5,000/mo</span></div>
              <div className="flex justify-between"><span className="text-secondary-500">Emergency</span><span>+998909876543</span></div>
            </div>
          </Card>
        </div>
      )}

      {activeTab === 'attendance' && (
        <Card title="Recent Attendance">
          <table className="w-full text-sm">
            <thead><tr className="border-b dark:border-secondary-700"><th className="text-left py-2">Date</th><th className="text-left py-2">Check In</th><th className="text-left py-2">Check Out</th><th className="text-left py-2">Hours</th><th className="text-left py-2">Status</th></tr></thead>
            <tbody>
              <tr className="border-b dark:border-secondary-700"><td className="py-2">2024-01-15</td><td className="py-2">09:00</td><td className="py-2">18:00</td><td className="py-2">9h</td><td className="py-2"><Badge variant="success">Present</Badge></td></tr>
              <tr className="border-b dark:border-secondary-700"><td className="py-2">2024-01-14</td><td className="py-2">09:15</td><td className="py-2">17:45</td><td className="py-2">8.5h</td><td className="py-2"><Badge variant="warning">Late</Badge></td></tr>
              <tr><td className="py-2">2024-01-13</td><td className="py-2">-</td><td className="py-2">-</td><td className="py-2">-</td><td className="py-2"><Badge variant="default">Weekend</Badge></td></tr>
            </tbody>
          </table>
        </Card>
      )}

      {activeTab === 'payroll' && (
        <Card title="Payroll History">
          <table className="w-full text-sm">
            <thead><tr className="border-b dark:border-secondary-700"><th className="text-left py-2">Period</th><th className="text-right py-2">Base</th><th className="text-right py-2">Bonus</th><th className="text-right py-2">Deductions</th><th className="text-right py-2">Net</th><th className="text-left py-2">Status</th></tr></thead>
            <tbody>
              <tr className="border-b dark:border-secondary-700"><td className="py-2">Jan 2024</td><td className="py-2 text-right">$5,000</td><td className="py-2 text-right">$500</td><td className="py-2 text-right">$650</td><td className="py-2 text-right font-bold">$4,850</td><td className="py-2"><Badge variant="success">Paid</Badge></td></tr>
              <tr><td className="py-2">Dec 2023</td><td className="py-2 text-right">$5,000</td><td className="py-2 text-right">$0</td><td className="py-2 text-right">$600</td><td className="py-2 text-right font-bold">$4,400</td><td className="py-2"><Badge variant="success">Paid</Badge></td></tr>
            </tbody>
          </table>
        </Card>
      )}

      {activeTab === 'leaves' && (
        <Card title="Leave Requests">
          <table className="w-full text-sm">
            <thead><tr className="border-b dark:border-secondary-700"><th className="text-left py-2">Type</th><th className="text-left py-2">From</th><th className="text-left py-2">To</th><th className="text-left py-2">Days</th><th className="text-left py-2">Status</th></tr></thead>
            <tbody>
              <tr className="border-b dark:border-secondary-700"><td className="py-2">Annual</td><td className="py-2">2024-02-01</td><td className="py-2">2024-02-05</td><td className="py-2">5</td><td className="py-2"><Badge variant="success">Approved</Badge></td></tr>
              <tr><td className="py-2">Sick</td><td className="py-2">2024-01-03</td><td className="py-2">2024-01-03</td><td className="py-2">1</td><td className="py-2"><Badge variant="success">Approved</Badge></td></tr>
            </tbody>
          </table>
        </Card>
      )}
    </div>
  );
}
