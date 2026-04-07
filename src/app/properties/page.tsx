'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Home, Plus, ChevronRight, Search, Bed, Bath } from 'lucide-react';

import { useProperties, useCreateProperty, type CreatePropertyInput } from '@/lib/queries/useProperties';

export default function PropertiesPage() {
  const { data: properties = [], isLoading } = useProperties();
  const [search, setSearch] = useState('');
  const [showAdd, setShowAdd] = useState(false);

  const filtered = properties.filter(
    (p) =>
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      (p.address ?? '').toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <div className="p-4 md:p-6 space-y-4 max-w-3xl mx-auto">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold text-slate-900">Properties</h1>
        <button onClick={() => setShowAdd(true)} className="btn-primary flex items-center gap-2 text-sm">
          <Plus className="h-4 w-4" />
          Add
        </button>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
        <input
          type="text"
          placeholder="Search properties..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full rounded-lg border border-border bg-white pl-9 pr-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      {/* List */}
      {isLoading ? (
        <div className="space-y-2">
          {[1, 2, 3].map((i) => (
            <div key={i} className="card p-4 animate-pulse h-20" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="card p-10 text-center">
          <Home className="h-10 w-10 text-slate-300 mx-auto mb-3" />
          <p className="font-medium text-slate-600">
            {search ? 'No properties match your search' : 'No properties yet'}
          </p>
          {!search && (
            <button onClick={() => setShowAdd(true)} className="btn-primary mt-4 text-sm">
              Add your first property
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-2">
          {filtered.map((prop) => (
            <Link
              key={prop.id}
              href={`/properties/${prop.id}`}
              className="card p-4 flex items-center gap-4 hover:bg-slate-50 transition-colors"
            >
              <div className="h-10 w-10 rounded-xl bg-blue-100 flex items-center justify-center flex-shrink-0">
                <Home className="h-5 w-5 text-blue-600" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-slate-900 truncate">{prop.name}</p>
                {prop.address && <p className="text-sm text-slate-500 truncate">{prop.address}</p>}
                <div className="flex items-center gap-3 mt-1">
                  {prop.bedrooms != null && (
                    <span className="flex items-center gap-1 text-xs text-slate-400">
                      <Bed className="h-3 w-3" />
                      {prop.bedrooms}
                    </span>
                  )}
                  {prop.bathrooms != null && (
                    <span className="flex items-center gap-1 text-xs text-slate-400">
                      <Bath className="h-3 w-3" />
                      {prop.bathrooms}
                    </span>
                  )}
                  {prop.market_segment && (
                    <span className="text-xs text-slate-400">{prop.market_segment}</span>
                  )}
                </div>
              </div>
              <ChevronRight className="h-4 w-4 text-slate-400 flex-shrink-0" />
            </Link>
          ))}
        </div>
      )}

      {showAdd && <AddPropertyModal onClose={() => setShowAdd(false)} />}
    </div>
  );
}

function AddPropertyModal({ onClose }: { onClose: () => void }) {
  const createProperty = useCreateProperty();
  const [form, setForm] = useState<Partial<CreatePropertyInput>>({ name: '' });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name) return;
    await createProperty.mutateAsync(form as CreatePropertyInput);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50">
      <div className="w-full sm:max-w-md bg-white rounded-t-2xl sm:rounded-2xl p-6 space-y-4">
        <h2 className="font-semibold text-slate-900">Add Property</h2>
        <form onSubmit={handleSubmit} className="space-y-3">
          <input
            type="text"
            placeholder="Property name *"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="w-full rounded-lg border border-border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
          />
          <input
            type="text"
            placeholder="Address"
            value={form.address ?? ''}
            onChange={(e) => setForm({ ...form, address: e.target.value })}
            className="w-full rounded-lg border border-border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <div className="grid grid-cols-2 gap-3">
            <input
              type="number"
              placeholder="Bedrooms"
              value={form.bedrooms ?? ''}
              onChange={(e) => setForm({ ...form, bedrooms: Number(e.target.value) || undefined })}
              className="rounded-lg border border-border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <input
              type="number"
              step="0.5"
              placeholder="Bathrooms"
              value={form.bathrooms ?? ''}
              onChange={(e) => setForm({ ...form, bathrooms: Number(e.target.value) || undefined })}
              className="rounded-lg border border-border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div className="flex gap-3">
            <button type="button" onClick={onClose} className="btn-secondary flex-1">
              Cancel
            </button>
            <button type="submit" className="btn-primary flex-1" disabled={createProperty.isPending}>
              {createProperty.isPending ? 'Saving...' : 'Save'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
