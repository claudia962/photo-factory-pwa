'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { BarChart2, AlertTriangle, FlaskConical } from 'lucide-react';

import { useReshootAlerts } from '@/lib/queries/useReshootAlerts';
import { useABTests } from '@/lib/queries/useABTests';
import { useProperties } from '@/lib/queries/useProperties';
import { formatDate } from '@/lib/utils';

export default function OptimizationPage() {
  const { data: properties = [] } = useProperties();
  const { data: alerts = [] } = useReshootAlerts();
  const { data: abTests = [] } = useABTests();
  const [tab, setTab] = useState<'alerts' | 'abtests'>('alerts');

  const activeAlerts = alerts.filter((a) => !a.dismissed && !a.actioned);
  const activeTests = abTests.filter((t) => t.status === 'active');
  const completedTests = abTests.filter((t) => t.status === 'completed');

  return (
    <div className="p-4 md:p-6 space-y-4 max-w-3xl mx-auto">
      <div>
        <h1 className="text-xl font-bold text-slate-900">Optimization</h1>
        <p className="text-slate-500 text-sm mt-0.5">Reshoot alerts and A/B test results</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-2">
        <StatCard label="Active Alerts" value={activeAlerts.length} red={activeAlerts.length > 0} />
        <StatCard label="A/B Running" value={activeTests.length} />
        <StatCard label="Tests Complete" value={completedTests.length} />
      </div>

      {/* Tabs */}
      <div className="flex border-b border-border">
        {(['alerts', 'abtests'] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${
              tab === t ? 'border-blue-600 text-blue-600' : 'border-transparent text-slate-500'
            }`}
          >
            {t === 'alerts' ? `Reshoot Alerts (${activeAlerts.length})` : `A/B Tests (${abTests.length})`}
          </button>
        ))}
      </div>

      {tab === 'alerts' && (
        <div className="space-y-2">
          {activeAlerts.length === 0 ? (
            <div className="card p-8 text-center">
              <AlertTriangle className="h-10 w-10 text-slate-200 mx-auto mb-3" />
              <p className="text-slate-500 text-sm">All caught up — no active reshoot alerts.</p>
            </div>
          ) : (
            activeAlerts.map((alert) => {
              const prop = properties.find((p) => p.id === alert.property_id);
              return (
                <div key={alert.id} className="card p-4">
                  <div className="flex items-start gap-3">
                    <AlertTriangle
                      className={`h-4 w-4 mt-0.5 flex-shrink-0 ${
                        alert.severity === 'critical' || alert.severity === 'high'
                          ? 'text-red-500'
                          : alert.severity === 'medium'
                          ? 'text-amber-500'
                          : 'text-slate-400'
                      }`}
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap mb-1">
                        <span className={`${
                          alert.severity === 'critical' || alert.severity === 'high' ? 'badge-red' : 'badge-yellow'
                        }`}>
                          {alert.severity}
                        </span>
                        <span className="text-xs text-slate-500">{prop?.name}</span>
                        <span className="text-xs text-slate-400">{alert.alert_type.replace(/_/g, ' ')}</span>
                      </div>
                      <p className="text-sm text-slate-900">{alert.reason}</p>
                      {alert.recommended_action && (
                        <p className="text-xs text-slate-500 mt-1">{alert.recommended_action}</p>
                      )}
                      <div className="mt-2">
                        <Link
                          href={`/properties/${alert.property_id}/shoot-guide`}
                          className="text-xs text-blue-600 hover:underline"
                        >
                          Open Shoot Guide →
                        </Link>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {tab === 'abtests' && (
        <div className="space-y-2">
          {abTests.length === 0 ? (
            <div className="card p-8 text-center">
              <FlaskConical className="h-10 w-10 text-slate-200 mx-auto mb-3" />
              <p className="text-slate-500 text-sm">No A/B tests yet.</p>
            </div>
          ) : (
            abTests.map((test) => {
              const prop = properties.find((p) => p.id === test.property_id);
              const aWinner = test.winner === 'a';
              const bWinner = test.winner === 'b';
              return (
                <div key={test.id} className="card p-4 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-medium text-sm text-slate-900">{test.test_name ?? 'A/B Test'}</p>
                      <p className="text-xs text-slate-500">{prop?.name} · {formatDate(test.created_at)}</p>
                    </div>
                    <span className={`flex-shrink-0 text-xs font-medium rounded-full px-2 py-0.5 ${
                      test.status === 'active' ? 'bg-blue-100 text-blue-700'
                      : test.status === 'completed' ? 'bg-emerald-100 text-emerald-700'
                      : 'bg-slate-100 text-slate-500'
                    }`}>
                      {test.status}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <VariantBar
                      label="Variant A"
                      impressions={test.variant_a_impressions}
                      ctr={test.variant_a_ctr}
                      winner={aWinner}
                    />
                    <VariantBar
                      label="Variant B"
                      impressions={test.variant_b_impressions}
                      ctr={test.variant_b_ctr}
                      winner={bWinner}
                    />
                  </div>

                  {test.winner && (
                    <p className="text-xs text-emerald-700 font-medium">
                      Winner: Variant {test.winner.toUpperCase()}
                      {test.confidence_level != null &&
                        ` (p=${(1 - test.confidence_level).toFixed(3)})`}
                    </p>
                  )}
                </div>
              );
            })
          )}
        </div>
      )}
    </div>
  );
}

function StatCard({ label, value, red }: { label: string; value: number; red?: boolean }) {
  return (
    <div className="card p-3 text-center">
      <p className={`text-xl font-bold ${red && value > 0 ? 'text-red-600' : 'text-slate-900'}`}>{value}</p>
      <p className="text-xs text-slate-500 mt-0.5">{label}</p>
    </div>
  );
}

function VariantBar({
  label,
  impressions,
  ctr,
  winner,
}: {
  label: string;
  impressions: number;
  ctr: number | null;
  winner: boolean;
}) {
  return (
    <div className={`rounded-lg border p-2 ${winner ? 'border-emerald-400 bg-emerald-50' : 'border-border'}`}>
      <p className="text-xs font-medium text-slate-700">{label} {winner && '🏆'}</p>
      <p className="text-xs text-slate-500">{impressions.toLocaleString()} impressions</p>
      {ctr != null && (
        <p className="text-xs font-semibold text-slate-900 mt-0.5">{(ctr * 100).toFixed(2)}% CTR</p>
      )}
    </div>
  );
}
