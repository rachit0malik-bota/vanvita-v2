'use client';

import { useState } from 'react';
import { UserTime } from '../UserTime';

interface Session {
  id: string;
  referenceCode: string;
  status: string;
  sessionTypeId: string;
  sessionLabel: string;
  startsAt: string;
  endsAt: string;
  createdAt: string;
  clientName: string;
  clientEmail: string;
  timezoneCity: string;
  teacherName: string;
  notes: string | null;
}

interface KPIs {
  total: number;
  confirmed: number;
  completed: number;
  cancelled: number;
}

interface Props {
  sessions: Session[];
  kpis: KPIs;
}

type StatusFilter = 'all' | 'confirmed' | 'completed' | 'cancelled' | 'no_show';

const STATUS_BADGE: Record<string, string> = {
  confirmed: 'bg-green-100 text-green-700',
  pending: 'bg-yellow-100 text-yellow-700',
  completed: 'bg-blue-100 text-blue-700',
  cancelled: 'bg-red-100 text-red-600',
  no_show: 'bg-gray-100 text-gray-600',
};

export function AdminSessionsTable({ sessions, kpis }: Props) {
  const [filter, setFilter] = useState<StatusFilter>('all');
  const [search, setSearch] = useState('');

  const filtered = sessions.filter((s) => {
    if (filter !== 'all' && s.status !== filter) return false;
    if (search) {
      const q = search.toLowerCase();
      return (
        s.clientName.toLowerCase().includes(q) ||
        s.clientEmail.toLowerCase().includes(q) ||
        s.referenceCode.toLowerCase().includes(q) ||
        s.teacherName.toLowerCase().includes(q)
      );
    }
    return true;
  });

  return (
    <div className="p-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="mb-6">
        <h1 className="font-serif text-2xl text-[#3B2314]">All Sessions</h1>
      </div>

      {/* KPI tiles */}
      <div className="grid grid-cols-4 gap-4 mb-6">
        {[
          { label: 'Total', value: kpis.total, color: 'text-[#3B2314]' },
          { label: 'Confirmed', value: kpis.confirmed, color: 'text-green-700' },
          { label: 'Completed', value: kpis.completed, color: 'text-blue-700' },
          { label: 'Cancelled', value: kpis.cancelled, color: 'text-red-600' },
        ].map((tile) => (
          <div key={tile.label} className="bg-white rounded-2xl border border-[#E8D9CC] p-5">
            <p className="text-xs text-[#A0856A] font-medium uppercase tracking-wide mb-1">{tile.label}</p>
            <p className={`text-3xl font-serif ${tile.color}`}>{tile.value}</p>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="flex gap-3 items-center mb-5 flex-wrap">
        <div className="flex gap-1 p-1 bg-[#F5EDE6] rounded-xl">
          {(['all', 'confirmed', 'completed', 'cancelled', 'no_show'] as StatusFilter[]).map((s) => (
            <button
              key={s}
              onClick={() => setFilter(s)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium capitalize transition ${
                filter === s ? 'bg-white text-[#3B2314] shadow-sm' : 'text-[#6E5343] hover:text-[#3B2314]'
              }`}
            >
              {s.replace('_', ' ')}
            </button>
          ))}
        </div>

        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search client, email, ref, teacher…"
          className="flex-1 min-w-48 px-4 py-2 rounded-xl border border-[#D4BBA8] bg-white text-sm text-[#3B2314] placeholder-[#A0856A] focus:outline-none focus:ring-2 focus:ring-[#752D43]/30 focus:border-[#752D43] transition"
        />
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-[#E8D9CC] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[#E8D9CC] bg-[#FAF6F3]">
                {['Ref', 'Date', 'Booked', 'Session', 'Client', 'Teacher', 'Status'].map((h) => (
                  <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-[#A0856A] uppercase tracking-wide">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center py-10 text-sm text-[#A0856A]">
                    No sessions found.
                  </td>
                </tr>
              ) : (
                filtered.map((s, i) => {
                  return (
                    <tr key={s.id} className={`border-b border-[#F0E6DA] hover:bg-[#FAF6F3] transition ${i === filtered.length - 1 ? 'border-0' : ''}`}>
                      <td className="px-4 py-3 font-mono text-xs text-[#3B2314]">{s.referenceCode}</td>
                      <td className="px-4 py-3 text-[#3B2314] whitespace-nowrap">
                        <p>
                          <UserTime value={s.startsAt} variant="dateShort" />
                        </p>
                        <p className="text-xs text-[#A0856A]">
                          <UserTime value={s.startsAt} variant="time" showZone />
                        </p>
                      </td>
                      <td className="px-4 py-3 text-xs text-[#6E5343] whitespace-nowrap">
                        <UserTime value={s.createdAt} variant="datetime" showZone />
                      </td>
                      <td className="px-4 py-3 text-[#6E5343] text-xs">{s.sessionLabel}</td>
                      <td className="px-4 py-3">
                        <p className="text-[#3B2314]">{s.clientName}</p>
                        <p className="text-xs text-[#A0856A]">{s.clientEmail}</p>
                      </td>
                      <td className="px-4 py-3 text-[#6E5343]">{s.teacherName}</td>
                      <td className="px-4 py-3">
                        <span className={`text-xs px-2.5 py-1 rounded-full font-medium capitalize ${STATUS_BADGE[s.status] ?? 'bg-gray-100 text-gray-600'}`}>
                          {s.status.replace('_', ' ')}
                        </span>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      <p className="text-xs text-[#A0856A] mt-3">
        Showing {filtered.length} of {sessions.length} sessions
      </p>
    </div>
  );
}
