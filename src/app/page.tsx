'use client';

import React from 'react';
import Link from 'next/link';
import { Camera, Home, BarChart2, AlertTriangle, FileText, ChevronRight } from 'lucide-react';

import { useProperties } from '@/lib/queries/useProperties';
import { useReshootAlerts } from '@/lib/queries/useReshootAlerts';
import { useABTests } from '@/lib/queries/useABTests';

export default function DashboardPage() {
  const { data: properties = [], isLoading: propsLoading } = useProperties();
  const { data: alerts = [] } = useReshootAlerts();
  const { data: abTests = [] } = useABTests();

  const activeAlerts = alerts.filter((a) => !a.dismissed && !a.actioned);
  const criticalAlerts = activeAlerts.filter((a) => a.severity === 'critical' || a.severity === 'high');
  const activeTests = abTests.filter((t) => t.status === 'active');

  return (
    <div className="p-4 md:p-6 space-y-6 max-w-5xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>
        <p className="text-slate-500 text-sm mt-1">Overview of your photo processing activity</p>
      </div>

      {/* Quick actions */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <QuickAction href="/capture" icon={Camera} label="Capture" color="bg-blue-600" />
        <QuickAction href="/properties" icon={Home} label="Properties" color="bg-emerald-600" />
        <QuickAction href="/optimization" icon={BarChart2} label="Optimization" color="bg-violet-600" />
        <QuickAction href="/guardrails" icon={FileText} label="How AI Works" color="bg-slate-600" />
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-3 gap-3">
        <StatCard
          label="Properties"
          value={propsLoading ? '—' : String(properties.length)}
          sublabel="active listings"
        />
        <StatCard
          label="Reshoot Alerts"
          value={String(activeAlerts.length)}
          sublabel={criticalAlerts.length > 0 ? `${criticalAlerts.length} critical` : 'up to date'}
          valueColor={criticalAlerts.length > 0 ? 'text-red-600' : undefined}
        />
        <StatCard
          label="A/B Tests"
          value={String(activeTests.length)}
          sublabel="running"
        />
      </div>

      {/* Reshoot alerts preview */}
      {criticalAlerts.length > 0 && (
        <section>
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-semibold text-slate-900 flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-red-500" />
              Priority Reshoot Alerts
            </h2>
            <Link href="/optimization/reshoot" className="text-sm text-blue-600 hover:underline">
              View all
            </Link>
          </div>
          <div className="space-y-2">
            {criticalAlerts.slice(0, 3).map((alert) => {
              const prop = properties.find((p) => p.id === alert.property_id);
              return (
                <Link
                  key={alert.id}
                  href={`/properties/${alert.property_id}`}
                  className="card p-3 flex items-start gap-3 hover:bg-slate-50 transition-colors"
                >
                  <span
                    className={`mt-0.5 inline-flex h-2 w-2 rounded-full flex-shrink-0 ${
                      alert.severity === 'critical' ? 'bg-red-500' : 'bg-amber-500'
                    }`}
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-slate-900">{prop?.name ?? 'Property'}</p>
                    <p className="text-xs text-slate-500 truncate">{alert.reason}</p>
                  </div>
                  <ChevronRight className="h-4 w-4 text-slate-400 flex-shrink-0 mt-0.5" />
                </Link>
              );
            })}
          </div>
        </section>
      )}

      {/* Properties list preview */}
      <section>
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-semibold text-slate-900">Properties</h2>
          <Link href="/properties" className="text-sm text-blue-600 hover:underline">
            View all
          </Link>
        </div>
        {propsLoading ? (
          <div className="card p-6 text-center text-slate-400 text-sm">Loading...</div>
        ) : properties.length === 0 ? (
          <div className="card p-6 text-center">
            <p className="text-slate-500 text-sm">No properties yet.</p>
            <Link href="/properties" className="btn-primary mt-3 text-xs">
              Add a property
            </Link>
          </div>
        ) : (
          <div className="space-y-2">
            {properties.slice(0, 5).map((prop) => {
              const propAlerts = activeAlerts.filter((a) => a.property_id === prop.id);
              return (
                <Link
                  key={prop.id}
                  href={`/properties/${prop.id}`}
                  className="card p-3 flex items-center gap-3 hover:bg-slate-50 transition-colors"
                >
                  <div className="h-9 w-9 rounded-lg bg-blue-100 flex items-center justify-center flex-shrink-0">
                    <Home className="h-4 w-4 text-blue-600" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-slate-900 text-sm truncate">{prop.name}</p>
                    <p className="text-xs text-slate-500 truncate">{prop.address}</p>
                  </div>
                  {propAlerts.length > 0 && (
                    <span className="badge-red">{propAlerts.length} alert{propAlerts.length !== 1 ? 's' : ''}</span>
                  )}
                  <ChevronRight className="h-4 w-4 text-slate-400 flex-shrink-0" />
                </Link>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}

function QuickAction({
  href,
  icon: Icon,
  label,
  color,
}: {
  href: string;
  icon: React.ElementType;
  label: string;
  color: string;
}) {
  return (
    <Link
      href={href}
      className={`flex flex-col items-center gap-2 rounded-xl p-4 text-white ${color} hover:opacity-90 transition-opacity`}
    >
      <Icon className="h-6 w-6" />
      <span className="text-xs font-medium">{label}</span>
    </Link>
  );
}

function StatCard({
  label,
  value,
  sublabel,
  valueColor = 'text-slate-900',
}: {
  label: string;
  value: string;
  sublabel: string;
  valueColor?: string;
}) {
  return (
    <div className="card p-3">
      <p className="text-xs text-slate-500">{label}</p>
      <p className={`text-2xl font-bold mt-1 ${valueColor}`}>{value}</p>
      <p className="text-xs text-slate-400 mt-0.5">{sublabel}</p>
    </div>
  );
}
