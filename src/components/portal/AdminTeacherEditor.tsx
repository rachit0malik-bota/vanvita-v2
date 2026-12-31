'use client';

import { useState } from 'react';
import { Eye, EyeOff, Trash2 } from 'lucide-react';

export interface AdminTeacherForm {
  profileId: string;
  email: string;
  slug: string | null;
  fullName: string;
  roleTitle: string;
  baseCity: string;
  timezone: string;
  lineage: string;
  languages: string[];
  specialties: string[];
  certifications: string[];
  yearsExperience: number;
  availabilityNote: string;
  bio: string;
  imageUrl: string;
  imageAlt: string;
  defaultMeetingUrl: string;
  sortOrder: number;
  isPublic: boolean;
}

interface Props {
  teacher: AdminTeacherForm;
  onClose: () => void;
  onSaved: (teacher: AdminTeacherForm) => void;
  onDeleted: (profileId: string) => void;
}

function listToText(values: string[] | null | undefined) {
  return (values ?? []).join(', ');
}

function textToList(value: string) {
  return value
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
}

export function AdminTeacherEditor({ teacher, onClose, onSaved, onDeleted }: Props) {
  const [form, setForm] = useState(teacher);
  const [languagesText, setLanguagesText] = useState(listToText(teacher.languages));
  const [specialtiesText, setSpecialtiesText] = useState(listToText(teacher.specialties));
  const [certificationsText, setCertificationsText] = useState(listToText(teacher.certifications));
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [error, setError] = useState('');

  function update<K extends keyof AdminTeacherForm>(key: K, value: AdminTeacherForm[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!form.fullName.trim()) {
      setError('Full name is required.');
      return;
    }

    setSaving(true);
    setError('');

    const payload = {
      profileId: form.profileId,
      fullName: form.fullName.trim(),
      roleTitle: form.roleTitle.trim(),
      baseCity: form.baseCity.trim(),
      timezone: form.timezone.trim() || 'UTC',
      lineage: form.lineage.trim(),
      languages: textToList(languagesText),
      specialties: textToList(specialtiesText),
      certifications: textToList(certificationsText),
      yearsExperience: Number(form.yearsExperience) || 0,
      availabilityNote: form.availabilityNote.trim(),
      bio: form.bio.trim(),
      imageUrl: form.imageUrl.trim(),
      imageAlt: form.imageAlt.trim(),
      defaultMeetingUrl: form.defaultMeetingUrl.trim() || null,
      sortOrder: Number(form.sortOrder) || 0,
      isPublic: form.isPublic,
    };

    const res = await fetch('/api/admin/update-teacher', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await res.json().catch(() => ({}));

    if (!res.ok) {
      setError((data as { message?: string }).message ?? 'Could not save teacher.');
      setSaving(false);
      return;
    }

    onSaved({
      ...form,
      ...payload,
      defaultMeetingUrl: payload.defaultMeetingUrl ?? '',
      languages: payload.languages,
      specialties: payload.specialties,
      certifications: payload.certifications,
    });
    setSaving(false);
  }

  async function handleDelete() {
    setDeleting(true);
    setError('');

    const res = await fetch('/api/admin/delete-teacher', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ profileId: form.profileId }),
    });
    const data = await res.json().catch(() => ({}));

    if (!res.ok) {
      setError((data as { message?: string }).message ?? 'Could not delete teacher.');
      setDeleting(false);
      return;
    }

    onDeleted(form.profileId);
    setDeleting(false);
  }

  const busy = saving || deleting;
  const fieldClass =
    'w-full px-3 py-2 rounded-xl border border-[#D4BBA8] bg-[#FAF6F3] text-sm text-[#3B2314] focus:outline-none focus:ring-2 focus:ring-[#752D43]/30 focus:border-[#752D43]';

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/40 p-4">
      <form
        onSubmit={handleSave}
        className="my-8 w-full max-w-3xl rounded-2xl border border-[#E8D9CC] bg-white p-6 shadow-xl space-y-5"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="font-serif text-xl text-[#3B2314]">Edit teacher</h2>
            <p className="text-xs text-[#A0856A] mt-1">{form.email}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={busy}
            className="text-xs px-3 py-1.5 rounded-full border border-[#D4BBA8] text-[#6E5343] hover:bg-[#FAF6F3] disabled:opacity-60"
          >
            Close
          </button>
        </div>

        {error ? <p className="text-sm text-red-600">{error}</p> : null}

        <div className="flex items-center justify-between gap-4 rounded-xl border border-[#E8D9CC] bg-[#FAF6F3] px-4 py-3">
          <div>
            <p className="text-sm font-medium text-[#3B2314]">Public visibility</p>
            <p className="text-xs text-[#A0856A] mt-0.5">
              {form.isPublic
                ? 'This teacher is shown on the public site.'
                : 'This teacher is hidden from the public site.'}
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={form.isPublic}
            aria-label={form.isPublic ? 'Hide teacher from public site' : 'Show teacher on public site'}
            disabled={busy}
            onClick={() => update('isPublic', !form.isPublic)}
            className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-medium transition disabled:opacity-60 ${
              form.isPublic
                ? 'bg-green-600 text-white'
                : 'bg-white border border-[#D4BBA8] text-[#6E5343]'
            }`}
          >
            {form.isPublic ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
            {form.isPublic ? 'Public' : 'Hidden'}
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <label className="block text-xs text-[#A0856A]">
            Full name
            <input
              required
              value={form.fullName}
              onChange={(e) => update('fullName', e.target.value)}
              className={`${fieldClass} mt-1`}
            />
          </label>
          <label className="block text-xs text-[#A0856A]">
            Slug
            <input value={form.slug ?? 'Created on save'} readOnly className={`${fieldClass} mt-1 opacity-70`} />
          </label>
          <label className="block text-xs text-[#A0856A]">
            Role title
            <input
              value={form.roleTitle}
              onChange={(e) => update('roleTitle', e.target.value)}
              className={`${fieldClass} mt-1`}
            />
          </label>
          <label className="block text-xs text-[#A0856A]">
            Base city
            <input
              value={form.baseCity}
              onChange={(e) => update('baseCity', e.target.value)}
              className={`${fieldClass} mt-1`}
            />
          </label>
          <label className="block text-xs text-[#A0856A]">
            Timezone
            <input
              value={form.timezone}
              onChange={(e) => update('timezone', e.target.value)}
              className={`${fieldClass} mt-1`}
            />
          </label>
          <label className="block text-xs text-[#A0856A]">
            Years experience
            <input
              type="number"
              min={0}
              max={80}
              value={form.yearsExperience}
              onChange={(e) => update('yearsExperience', Number(e.target.value))}
              className={`${fieldClass} mt-1`}
            />
          </label>
          <label className="block text-xs text-[#A0856A] md:col-span-2">
            Lineage
            <input
              value={form.lineage}
              onChange={(e) => update('lineage', e.target.value)}
              className={`${fieldClass} mt-1`}
            />
          </label>
          <label className="block text-xs text-[#A0856A] md:col-span-2">
            Languages (comma separated)
            <input
              value={languagesText}
              onChange={(e) => setLanguagesText(e.target.value)}
              className={`${fieldClass} mt-1`}
            />
          </label>
          <label className="block text-xs text-[#A0856A] md:col-span-2">
            Specialties (comma separated)
            <input
              value={specialtiesText}
              onChange={(e) => setSpecialtiesText(e.target.value)}
              className={`${fieldClass} mt-1`}
            />
          </label>
          <label className="block text-xs text-[#A0856A] md:col-span-2">
            Certifications (comma separated)
            <input
              value={certificationsText}
              onChange={(e) => setCertificationsText(e.target.value)}
              className={`${fieldClass} mt-1`}
            />
          </label>
          <label className="block text-xs text-[#A0856A] md:col-span-2">
            Bio
            <textarea
              rows={4}
              value={form.bio}
              onChange={(e) => update('bio', e.target.value)}
              className={`${fieldClass} mt-1`}
            />
          </label>
          <label className="block text-xs text-[#A0856A] md:col-span-2">
            Availability note
            <input
              value={form.availabilityNote}
              onChange={(e) => update('availabilityNote', e.target.value)}
              className={`${fieldClass} mt-1`}
            />
          </label>
          <label className="block text-xs text-[#A0856A] md:col-span-2">
            Image URL
            <input
              value={form.imageUrl}
              onChange={(e) => update('imageUrl', e.target.value)}
              className={`${fieldClass} mt-1`}
            />
          </label>
          <label className="block text-xs text-[#A0856A] md:col-span-2">
            Image alt text
            <input
              value={form.imageAlt}
              onChange={(e) => update('imageAlt', e.target.value)}
              className={`${fieldClass} mt-1`}
            />
          </label>
          <label className="block text-xs text-[#A0856A] md:col-span-2">
            Default meeting URL
            <input
              value={form.defaultMeetingUrl}
              onChange={(e) => update('defaultMeetingUrl', e.target.value)}
              className={`${fieldClass} mt-1`}
            />
          </label>
          <label className="block text-xs text-[#A0856A]">
            Sort order
            <input
              type="number"
              min={0}
              value={form.sortOrder}
              onChange={(e) => update('sortOrder', Number(e.target.value))}
              className={`${fieldClass} mt-1`}
            />
          </label>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <div>
            {!confirmDelete ? (
              <button
                type="button"
                onClick={() => setConfirmDelete(true)}
                disabled={busy}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-full border border-red-200 text-sm text-red-600 hover:bg-red-50 disabled:opacity-60"
              >
                <Trash2 className="h-4 w-4" />
                Delete teacher
              </button>
            ) : (
              <div className="flex items-center gap-2">
                <span className="text-xs text-red-700 font-medium">Delete this teacher?</span>
                <button
                  type="button"
                  onClick={handleDelete}
                  disabled={busy}
                  className="px-3 py-1.5 rounded-full bg-red-600 text-white text-xs font-medium hover:bg-red-700 disabled:opacity-60"
                >
                  {deleting ? 'Deleting…' : 'Yes, delete'}
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmDelete(false)}
                  disabled={busy}
                  className="px-3 py-1.5 rounded-full border border-[#D4BBA8] text-xs text-[#6E5343] hover:bg-[#FAF6F3] disabled:opacity-60"
                >
                  Cancel
                </button>
              </div>
            )}
          </div>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={onClose}
              disabled={busy}
              className="px-4 py-2 rounded-full border border-[#D4BBA8] text-sm text-[#6E5343] hover:bg-[#FAF6F3] disabled:opacity-60"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={busy}
              className="px-5 py-2 rounded-full bg-[#752D43] text-white text-sm font-medium hover:bg-[#5E2435] disabled:opacity-60"
            >
              {saving ? 'Saving…' : 'Save teacher'}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
