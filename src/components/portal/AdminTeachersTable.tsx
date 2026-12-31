'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { Ban, Mail, Pencil, UserCheck } from 'lucide-react';
import { AdminTeacherEditor, type AdminTeacherForm } from './AdminTeacherEditor';
import { UserTime } from '../UserTime';

type ProfileStatus = 'pending' | 'active' | 'inactive';

interface Teacher {
  profileId: string;
  name: string;
  email: string;
  status: ProfileStatus;
  invitedAt: Date | string | null;
  // null until teacher completes their profile setup
  id: string | null;
  slug: string | null;
  sortOrder: number | null;
  isPublic: boolean | null;
  roleTitle: string | null;
  baseCity: string | null;
  timezone: string | null;
  lineage: string | null;
  languages: string[] | null;
  specialties: string[] | null;
  certifications: string[] | null;
  yearsExperience: number | null;
  availabilityNote: string | null;
  bio: string | null;
  imageUrl: string | null;
  imageAlt: string | null;
  defaultMeetingUrl: string | null | undefined;
}

function toEditorForm(t: Teacher): AdminTeacherForm {
  return {
    profileId: t.profileId,
    email: t.email,
    slug: t.slug,
    fullName: t.name,
    roleTitle: t.roleTitle ?? '',
    baseCity: t.baseCity ?? '',
    timezone: t.timezone ?? 'UTC',
    lineage: t.lineage ?? '',
    languages: t.languages ?? [],
    specialties: t.specialties ?? [],
    certifications: t.certifications ?? [],
    yearsExperience: t.yearsExperience ?? 0,
    availabilityNote: t.availabilityNote ?? '',
    bio: t.bio ?? '',
    imageUrl: t.imageUrl ?? '',
    imageAlt: t.imageAlt ?? '',
    defaultMeetingUrl: t.defaultMeetingUrl ?? '',
    sortOrder: t.sortOrder ?? 0,
    isPublic: Boolean(t.isPublic),
  };
}

interface Props {
  teachers: Teacher[];
}

// ── Badge config ─────────────────────────────────────────────────────────────
const STATUS_BADGE: Record<ProfileStatus, { label: string; classes: string }> = {
  pending:  { label: 'Invite pending', classes: 'bg-amber-100  text-amber-700'  },
  active:   { label: 'Active',         classes: 'bg-green-100  text-green-700'  },
  inactive: { label: 'Inactive',       classes: 'bg-red-100    text-red-600'    },
};

function ActionIconButton({
  label,
  onClick,
  disabled,
  className,
  children,
}: {
  label: string;
  onClick: () => void;
  disabled?: boolean;
  className: string;
  children: React.ReactNode;
}) {
  return (
    <span className="relative inline-flex group/action">
      <button
        type="button"
        onClick={onClick}
        disabled={disabled}
        aria-label={label}
        className={className}
      >
        {children}
      </button>
      <span
        role="tooltip"
        className="pointer-events-none absolute bottom-full left-1/2 z-30 mb-1.5 -translate-x-1/2 whitespace-nowrap rounded-md bg-[#3B2314] px-2 py-1 text-[11px] font-medium text-white opacity-0 shadow-md transition group-hover/action:opacity-100 group-focus-within/action:opacity-100"
      >
        {label}
      </span>
    </span>
  );
}

export function AdminTeachersTable({ teachers: initial }: Props) {
  const router = useRouter();
  const [teachers, setTeachers] = useState(initial);

  // Keep local list in sync when server refreshes data (router.refresh())
  useEffect(() => { setTeachers(initial); }, [initial]);

  // ── Toast notification ────────────────────────────────────────────────────
  type Toast = { id: number; kind: 'success' | 'error'; text: string };
  const [toasts, setToasts]   = useState<Toast[]>([]);
  const toastIdRef            = useRef(0);

  function showToast(kind: Toast['kind'], text: string) {
    const id = ++toastIdRef.current;
    setToasts((prev) => [...prev, { id, kind, text }]);
    setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 5000);
  }

  // ── New-invite form ───────────────────────────────────────────────────────
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteName,  setInviteName]  = useState('');
  const [inviting,    setInviting]    = useState(false);

  // ── Per-row action state ──────────────────────────────────────────────────
  type RowState = 'idle' | 'sending' | 'done' | 'error';
  const [rowState,    setRowState]    = useState<Record<string, RowState>>({});
  const [rowMsg,      setRowMsg]      = useState<Record<string, string>>({});
  const [editing, setEditing] = useState<AdminTeacherForm | null>(null);

  async function callInvite(email: string, fullName: string) {
    const res  = await fetch('/api/admin/invite-teacher', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, fullName }),
    });
    const data = await res.json().catch(() => ({}));
    return { ok: res.ok, message: data.message as string | undefined };
  }

  async function callSetStatus(profileId: string, status: 'active' | 'inactive') {
    const res  = await fetch('/api/admin/set-teacher-status', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ profileId, status }),
    });
    const data = await res.json().catch(() => ({}));
    return { ok: res.ok, message: data.message as string | undefined };
  }

  async function handleInvite(e: React.FormEvent) {
    e.preventDefault();
    setInviting(true);
    const sentTo = inviteEmail;
    const { ok, message } = await callInvite(inviteEmail, inviteName);
    if (ok) {
      setInviteEmail('');
      setInviteName('');
      showToast('success', `Invitation sent to ${sentTo}`);
      router.refresh();         // triggers server re-fetch → useEffect syncs list
    } else {
      showToast('error', message ?? 'Failed to send invite.');
    }
    setInviting(false);
  }

  async function handleResend(t: Teacher) {
    setRowState((s) => ({ ...s, [t.profileId]: 'sending' }));
    setRowMsg((m)   => ({ ...m, [t.profileId]: '' }));
    const { ok, message } = await callInvite(t.email, t.name);
    if (ok) {
      setRowState((s) => ({ ...s, [t.profileId]: 'done' }));
      setRowMsg((m)   => ({ ...m, [t.profileId]: 'Sent!' }));
      setTimeout(() => setRowState((s) => ({ ...s, [t.profileId]: 'idle' })), 4000);
    } else {
      setRowState((s) => ({ ...s, [t.profileId]: 'error' }));
      setRowMsg((m)   => ({ ...m, [t.profileId]: message ?? 'Failed.' }));
    }
  }

  async function handleToggleStatus(t: Teacher) {
    const newStatus = t.status === 'inactive' ? 'active' : 'inactive';
    setRowState((s) => ({ ...s, [t.profileId]: 'sending' }));
    setRowMsg((m)   => ({ ...m, [t.profileId]: '' }));

    const { ok, message } = await callSetStatus(t.profileId, newStatus);
    if (ok) {
      // Optimistic update in local state
      setTeachers((prev) =>
        prev.map((r) => r.profileId === t.profileId ? { ...r, status: newStatus } : r),
      );
      setRowState((s) => ({ ...s, [t.profileId]: 'idle' }));
    } else {
      setRowState((s) => ({ ...s, [t.profileId]: 'error' }));
      setRowMsg((m)   => ({ ...m, [t.profileId]: message ?? 'Failed.' }));
    }
  }

  // ── Stats (recompute from live state) ────────────────────────────────────
  const counts = {
    total:    teachers.length,
    active:   teachers.filter((t) => t.status === 'active').length,
    pending:  teachers.filter((t) => t.status === 'pending').length,
    inactive: teachers.filter((t) => t.status === 'inactive').length,
  };

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-8">

      {/* Toast stack — fixed bottom-right */}
      <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-2 pointer-events-none">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`flex items-start gap-3 px-4 py-3 rounded-xl shadow-lg text-sm font-medium max-w-sm pointer-events-auto transition-all animate-in slide-in-from-bottom-2 ${
              t.kind === 'success'
                ? 'bg-green-600 text-white'
                : 'bg-red-600 text-white'
            }`}
          >
            <span className="shrink-0 mt-0.5">{t.kind === 'success' ? '✓' : '✕'}</span>
            <span>{t.text}</span>
          </div>
        ))}
      </div>

      {/* Header + Stats */}
      <div>
        <h1 className="font-serif text-2xl text-[#3B2314]">Teachers</h1>
        <div className="flex gap-3 mt-3 flex-wrap">
          {[
            { label: 'Total',         value: counts.total,    color: 'text-[#3B2314]'  },
            { label: 'Active',        value: counts.active,   color: 'text-green-700'  },
            { label: 'Invite pending',value: counts.pending,  color: 'text-amber-700'  },
            { label: 'Inactive',      value: counts.inactive, color: 'text-red-600'    },
          ].map(({ label, value, color }) => (
            <div key={label} className="bg-white border border-[#E8D9CC] rounded-xl px-4 py-2 text-center min-w-[90px]">
              <p className={`text-xl font-semibold ${color}`}>{value}</p>
              <p className="text-xs text-[#A0856A] mt-0.5">{label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Teacher table */}
      <div className="bg-white rounded-2xl border border-[#E8D9CC] overflow-visible">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-[#E8D9CC] bg-[#FAF6F3]">
              {['Name', 'Role', 'City', 'Status', 'Public', 'Invited', 'Actions'].map((h) => (
                <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-[#A0856A] uppercase tracking-wide">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {teachers.map((t, i) => {
              const badge = STATUS_BADGE[t.status];
              const rs    = rowState[t.profileId] ?? 'idle';
              const rm    = rowMsg[t.profileId]   ?? '';

              return (
                <tr
                  key={t.profileId}
                  className={`border-b border-[#F0E6DA] transition ${
                    t.status === 'inactive' ? 'opacity-60' : 'hover:bg-[#FAF6F3]'
                  } ${i === teachers.length - 1 ? 'border-0' : ''}`}
                >
                  {/* Name + email */}
                  <td className="px-4 py-3">
                    <p className="font-medium text-[#3B2314]">{t.name}</p>
                    <p className="text-xs text-[#A0856A]">{t.email}</p>
                  </td>

                  <td className="px-4 py-3 text-xs text-[#6E5343]">{t.roleTitle}</td>
                  <td className="px-4 py-3 text-xs text-[#6E5343]">{t.baseCity}</td>

                  {/* Status badge */}
                  <td className="px-4 py-3">
                    <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${badge.classes}`}>
                      {badge.label}
                    </span>
                  </td>

                  <td className="px-4 py-3">
                    <span
                      className={`text-xs px-2.5 py-1 rounded-full font-medium ${
                        t.isPublic ? 'bg-green-100 text-green-700' : 'bg-[#F0E6DA] text-[#6E5343]'
                      }`}
                    >
                      {t.isPublic ? 'Public' : 'Hidden'}
                    </span>
                  </td>

                  {/* Invited at */}
                  <td className="px-4 py-3 text-xs text-[#A0856A]">
                    {t.invitedAt ? <UserTime value={t.invitedAt} variant="datetime" showZone /> : '—'}
                  </td>

                  {/* Actions */}
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1.5">
                      <ActionIconButton
                        label="Edit"
                        onClick={() => setEditing(toEditorForm(t))}
                        disabled={rs === 'sending'}
                        className="p-1.5 rounded-lg border border-[#D4BBA8] text-[#752D43] hover:bg-[#FAF6F3] transition disabled:opacity-60"
                      >
                        <Pencil className="h-4 w-4" />
                      </ActionIconButton>

                      {t.status === 'pending' && (
                        <ActionIconButton
                          label={rs === 'done' ? 'Invite sent' : 'Resend invite'}
                          onClick={() => handleResend(t)}
                          disabled={rs === 'sending' || rs === 'done'}
                          className={`p-1.5 rounded-lg border transition disabled:opacity-60 ${
                            rs === 'done'
                              ? 'border-green-300 text-green-700 bg-green-50'
                              : 'border-[#D4BBA8] text-[#752D43] hover:bg-[#FAF6F3]'
                          }`}
                        >
                          <Mail className="h-4 w-4" />
                        </ActionIconButton>
                      )}

                      {t.status === 'active' && (
                        <ActionIconButton
                          label="Disable"
                          onClick={() => handleToggleStatus(t)}
                          disabled={rs === 'sending'}
                          className="p-1.5 rounded-lg border border-red-200 text-red-600 hover:bg-red-50 transition disabled:opacity-60"
                        >
                          <Ban className="h-4 w-4" />
                        </ActionIconButton>
                      )}

                      {t.status === 'inactive' && (
                        <ActionIconButton
                          label="Reactivate"
                          onClick={() => handleToggleStatus(t)}
                          disabled={rs === 'sending'}
                          className="p-1.5 rounded-lg border border-green-300 text-green-700 hover:bg-green-50 transition disabled:opacity-60"
                        >
                          <UserCheck className="h-4 w-4" />
                        </ActionIconButton>
                      )}

                      {rs === 'error' && rm && (
                        <span className="text-xs text-red-600">{rm}</span>
                      )}
                      {rs === 'done' && rm && (
                        <span className="text-xs text-green-700">{rm}</span>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Invite new teacher */}
      <div className="bg-white rounded-2xl border border-[#E8D9CC] p-6">
        <h2 className="font-medium text-[#3B2314] mb-1">Invite a new teacher</h2>
        <p className="text-xs text-[#A0856A] mb-4">
          An invite email is sent immediately. The link expires after 24 hours — use the mail icon on a pending row to send a fresh one.
        </p>
        <form onSubmit={handleInvite} className="flex gap-3 flex-wrap items-end">
          <div className="flex-1 min-w-44">
            <label className="block text-xs text-[#A0856A] mb-1">Full name</label>
            <input
              type="text" required
              value={inviteName}
              onChange={(e) => setInviteName(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-[#D4BBA8] bg-[#FAF6F3] text-sm text-[#3B2314] focus:outline-none focus:ring-2 focus:ring-[#752D43]/30 focus:border-[#752D43] transition"
              placeholder="Jane Doe"
            />
          </div>
          <div className="flex-1 min-w-44">
            <label className="block text-xs text-[#A0856A] mb-1">Email address</label>
            <input
              type="email" required
              value={inviteEmail}
              onChange={(e) => setInviteEmail(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-[#D4BBA8] bg-[#FAF6F3] text-sm text-[#3B2314] focus:outline-none focus:ring-2 focus:ring-[#752D43]/30 focus:border-[#752D43] transition"
              placeholder="jane@example.com"
            />
          </div>
          <button
            type="submit" disabled={inviting}
            className="px-6 py-2.5 rounded-full bg-[#752D43] text-white text-sm font-medium hover:bg-[#5E2435] transition disabled:opacity-60 shrink-0"
          >
            {inviting ? 'Sending…' : 'Send invite'}
          </button>
        </form>
      </div>

      {editing ? (
        <AdminTeacherEditor
          teacher={editing}
          onClose={() => setEditing(null)}
          onDeleted={(profileId) => {
            setTeachers((prev) => prev.filter((r) => r.profileId !== profileId));
            setEditing(null);
            showToast('success', 'Teacher deleted.');
            router.refresh();
          }}
          onSaved={(saved) => {
            setTeachers((prev) =>
              prev.map((row) =>
                row.profileId === saved.profileId
                  ? {
                      ...row,
                      name: saved.fullName,
                      roleTitle: saved.roleTitle,
                      baseCity: saved.baseCity,
                      timezone: saved.timezone,
                      lineage: saved.lineage,
                      languages: saved.languages,
                      specialties: saved.specialties,
                      certifications: saved.certifications,
                      yearsExperience: saved.yearsExperience,
                      availabilityNote: saved.availabilityNote,
                      bio: saved.bio,
                      imageUrl: saved.imageUrl,
                      imageAlt: saved.imageAlt,
                      defaultMeetingUrl: saved.defaultMeetingUrl,
                      sortOrder: saved.sortOrder,
                      isPublic: saved.isPublic,
                    }
                  : row,
              ),
            );
            setEditing(null);
            showToast('success', `${saved.fullName} saved.`);
            router.refresh();
          }}
        />
      ) : null}

    </div>
  );
}
