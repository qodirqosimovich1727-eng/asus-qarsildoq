'use client';

import React from 'react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';

const integrations = [
  { id: '1', name: 'Stripe', description: 'Payment processing', icon: '💳', status: 'connected' },
  { id: '2', name: 'Telegram Bot', description: 'Order notifications', icon: '📱', status: 'connected' },
  { id: '3', name: 'Google Analytics', description: 'Website analytics', icon: '📊', status: 'disconnected' },
  { id: '4', name: 'WhatsApp Business', description: 'Customer messaging', icon: '💬', status: 'disconnected' },
  { id: '5', name: 'QuickBooks', description: 'Accounting sync', icon: '📒', status: 'disconnected' },
];

export default function IntegrationsSettingsPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-secondary-900 dark:text-secondary-100">Integrations</h1>
        <button className="btn-primary">Add Integration</button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {integrations.map((integration) => (
          <Card key={integration.id}>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="text-2xl">{integration.icon}</span>
                <div>
                  <h3 className="font-semibold text-secondary-900 dark:text-secondary-100">{integration.name}</h3>
                  <p className="text-sm text-secondary-500">{integration.description}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant={integration.status === 'connected' ? 'success' : 'default'}>
                  {integration.status}
                </Badge>
                <button className={integration.status === 'connected' ? 'btn-ghost text-sm' : 'btn-primary text-sm'}>
                  {integration.status === 'connected' ? 'Configure' : 'Connect'}
                </button>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
