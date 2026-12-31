'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Layout,
  LayoutContent,
  LayoutHeader,
  VStack,
  HStack,
  StackItem,
} from '@astryxdesign/core/Layout';
import { Grid, GridSpan } from '@astryxdesign/core/Grid';
import { Heading, Text } from '@astryxdesign/core/Text';
import { TextInput } from '@astryxdesign/core/TextInput';
import { TextArea } from '@astryxdesign/core/TextArea';
import { NumberInput } from '@astryxdesign/core/NumberInput';
import { Tokenizer } from '@astryxdesign/core/Tokenizer';
import { Button } from '@astryxdesign/core/Button';
import { Banner } from '@astryxdesign/core/Banner';
import { Divider } from '@astryxdesign/core/Divider';
import { Avatar } from '@astryxdesign/core/Avatar';
import { FileInput } from '@astryxdesign/core/FileInput';
import type { SearchableItem, SearchSource } from '@astryxdesign/core/Typeahead';

const PROFILE_PHOTO_MAX_BYTES = 5 * 1024 * 1024;

interface TeacherProfileForm {
  fullName: string;
  yearsExperience: number;
  roleTitle: string;
  baseCity: string;
  languages: string[];
  lineage: string;
  bio: string;
  certifications: string[];
  specialties: string[];
  imageUrl: string;
}

interface Props {
  email: string;
  initialProfile: TeacherProfileForm;
}

const emptySource: SearchSource = {
  search: () => [],
  bootstrap: () => [],
};

function toTokens(values: string[]): SearchableItem[] {
  return values.map((value) => ({ id: value, label: value }));
}

function fromTokens(items: SearchableItem[]) {
  return items.map((item) => item.label.trim()).filter(Boolean);
}

export function ProfileEditor({ email, initialProfile }: Props) {
  const router = useRouter();
  const [form, setForm] = useState(initialProfile);
  const [saving, setSaving] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoError, setPhotoError] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  function update<K extends keyof TeacherProfileForm>(key: K, value: TeacherProfileForm[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  function selectedPhoto(files: File | File[] | null) {
    if (!files) return null;
    return Array.isArray(files) ? files[0] ?? null : files;
  }

  async function uploadPhoto(files: File | File[] | null) {
    const file = selectedPhoto(files);
    setPhotoFile(file);
    setPhotoError('');
    if (!file) return;

    setUploadingPhoto(true);
    setError('');
    setMessage('');

    try {
      const body = new FormData();
      body.append('photo', file);

      const res = await fetch('/api/portal/profile/photo', {
        method: 'POST',
        body,
      });
      const payload = (await res.json().catch(() => null)) as
        | { imageUrl?: string; message?: string }
        | null;

      if (res.ok && payload?.imageUrl) {
        update('imageUrl', payload.imageUrl);
        setPhotoFile(null);
        setMessage('Profile photo updated.');
        router.refresh();
      } else {
        setPhotoError(payload?.message || 'Could not upload your photo.');
      }
    } catch {
      setPhotoError('Could not upload your photo.');
    } finally {
      setUploadingPhoto(false);
    }
  }

  async function saveProfile() {
    if (!form.fullName.trim() || !form.roleTitle.trim() || !form.baseCity.trim()) {
      setError('Full name, title, and base city are required.');
      return;
    }

    setSaving(true);
    setError('');
    setMessage('');

    const res = await fetch('/api/portal/profile', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...form,
        fullName: form.fullName.trim(),
        roleTitle: form.roleTitle.trim(),
        baseCity: form.baseCity.trim(),
        yearsExperience: form.yearsExperience ?? 0,
        imageUrl: form.imageUrl.trim(),
      }),
    });

    if (res.ok) {
      setMessage('Profile saved.');
      router.refresh();
    } else {
      setError('Could not save your profile.');
    }
    setSaving(false);
  }

  return (
    <Layout
      height="fill"
      contentWidth={1440}
      header={
        <LayoutHeader hasDivider>
          <HStack vAlign="center" wrap="wrap" gap={2}>
            <StackItem size="fill">
              <Heading level={1}>My Profile</Heading>
            </StackItem>
            <Button
              label="Save profile"
              variant="primary"
              isLoading={saving}
              isDisabled={uploadingPhoto}
              onClick={saveProfile}
            />
          </HStack>
        </LayoutHeader>
      }
      content={
        <LayoutContent role="main" padding={4}>
          <VStack gap={4}>
            {message ? (
              <Banner
                status="success"
                title={message}
                collapsible={false}
                isDismissable
                onDismiss={() => setMessage('')}
              />
            ) : null}
            {error ? (
              <Banner
                status="error"
                title={error}
                collapsible={false}
                isDismissable
                onDismiss={() => setError('')}
              />
            ) : null}

            <Grid columns={{ minWidth: 320, max: 3 }} gap={10}>
              <VStack gap={1}>
                <Heading level={3} accessibilityLevel={2}>
                  Basic information
                </Heading>
                <Text type="supporting" color="secondary">
                  Your photo, name, and the details clients see first.
                </Text>
              </VStack>
              <GridSpan columns="full">
                <VStack gap={4}>
                  <HStack gap={3} vAlign="center" wrap="wrap">
                    <Avatar
                      src={form.imageUrl || undefined}
                      name={form.fullName}
                      alt={form.fullName}
                      size="xl"
                      tooltip={false}
                    />
                    <StackItem size="fill">
                      <FileInput
                        label="Profile photo"
                        value={photoFile}
                        onChange={(files) => setPhotoFile(selectedPhoto(files))}
                        changeAction={uploadPhoto}
                        accept="image/jpeg,image/png,image/webp"
                        maxSize={PROFILE_PHOTO_MAX_BYTES}
                        description="JPEG, PNG, or WebP, up to 5 MB. The photo is saved as soon as it uploads."
                        placeholder="Drop a photo or choose a file"
                        mode="dropzone"
                        isLoading={uploadingPhoto}
                        isDisabled={saving}
                        status={
                          photoError
                            ? { type: 'error', message: photoError }
                            : undefined
                        }
                      />
                    </StackItem>
                  </HStack>
                  <Grid columns={{ minWidth: 240, max: 2 }} gap={4}>
                    <TextInput
                      label="Full name"
                      value={form.fullName}
                      onChange={(value) => update('fullName', value)}
                      autoComplete="name"
                      isRequired
                    />
                    <TextInput
                      label="Email address"
                      value={email}
                      type="email"
                      autoComplete="email"
                      isReadOnly
                    />
                    <NumberInput
                      label="Years experience"
                      value={form.yearsExperience}
                      onChange={(value) => update('yearsExperience', value)}
                      min={0}
                      max={80}
                      isIntegerOnly
                    />
                    <TextInput
                      label="Base city"
                      value={form.baseCity}
                      onChange={(value) => update('baseCity', value)}
                      autoComplete="address-level2"
                      isRequired
                    />
                    <GridSpan columns="full">
                      <TextInput
                        label="Title and specialty role"
                        value={form.roleTitle}
                        onChange={(value) => update('roleTitle', value)}
                        isRequired
                      />
                    </GridSpan>
                  </Grid>
                </VStack>
              </GridSpan>
            </Grid>

            <Divider />

            <Grid columns={{ minWidth: 320, max: 3 }} gap={10}>
              <VStack gap={1}>
                <Heading level={3} accessibilityLevel={2}>
                  Teaching profile
                </Heading>
                <Text type="supporting" color="secondary">
                  Languages, training, biography, specialties, and certifications.
                </Text>
              </VStack>
              <GridSpan columns="full">
                <Grid columns={{ minWidth: 240, max: 2 }} gap={4}>
                  <Tokenizer
                    label="Languages"
                    searchSource={emptySource}
                    value={toTokens(form.languages)}
                    onChange={(items) => update('languages', fromTokens(items))}
                    hasCreate
                    placeholder="Type a language and press Enter"
                  />
                  <TextInput
                    label="Lineage and training"
                    value={form.lineage}
                    onChange={(value) => update('lineage', value)}
                  />
                  <GridSpan columns="full">
                    <TextArea
                      label="Short biography"
                      value={form.bio}
                      onChange={(value) => update('bio', value)}
                      rows={5}
                    />
                  </GridSpan>
                  <Tokenizer
                    label="Specialties"
                    searchSource={emptySource}
                    value={toTokens(form.specialties)}
                    onChange={(items) => update('specialties', fromTokens(items))}
                    hasCreate
                    placeholder="Type a specialty and press Enter"
                  />
                  <Tokenizer
                    label="Certifications"
                    searchSource={emptySource}
                    value={toTokens(form.certifications)}
                    onChange={(items) => update('certifications', fromTokens(items))}
                    hasCreate
                    placeholder="Type a certification and press Enter"
                  />
                </Grid>
              </GridSpan>
            </Grid>
          </VStack>
        </LayoutContent>
      }
    />
  );
}
