'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { DEFAULT_CMS_DATA } from '../data/vanvitaData';
import {
  BlogPost,
  FaqItem,
  MasterTeacher,
  OnlineProgramme,
  SiteContentConfig,
  VanvitaCmsData,
  YogaStyleOffer,
} from '../types/vanvita';

const CMS_STORAGE_KEY = 'vanvita_cms_store_v1';

interface VanvitaCmsContextValue {
  cms: VanvitaCmsData;
  addSpecialist: (specialist: Omit<MasterTeacher, 'id'> & { id?: string }) => MasterTeacher;
  updateSpecialist: (id: string, patch: Partial<MasterTeacher>) => void;
  deleteSpecialist: (id: string) => void;
  addYogaStyle: (style: Omit<YogaStyleOffer, 'id'> & { id?: string }) => YogaStyleOffer;
  updateYogaStyle: (id: string, patch: Partial<YogaStyleOffer>) => void;
  deleteYogaStyle: (id: string) => void;
  addProgramme: (prog: Omit<OnlineProgramme, 'id'> & { id?: string }) => OnlineProgramme;
  updateProgramme: (id: string, patch: Partial<OnlineProgramme>) => void;
  deleteProgramme: (id: string) => void;
  addFaq: (faq: Omit<FaqItem, 'id'> & { id?: string }) => FaqItem;
  updateFaq: (id: string, patch: Partial<FaqItem>) => void;
  deleteFaq: (id: string) => void;
  addBlogPost: (post: Omit<BlogPost, 'id'> & { id?: string }) => BlogPost;
  updateBlogPost: (id: string, patch: Partial<BlogPost>) => void;
  deleteBlogPost: (id: string) => void;
  updateSiteContent: (patch: Partial<SiteContentConfig>) => void;
  importCmsJson: (rawJson: string) => { ok: boolean; error?: string };
  resetToDefaults: () => void;
}

const VanvitaCmsContext = createContext<VanvitaCmsContextValue | null>(null);

function loadInitialCmsData(): VanvitaCmsData {
  try {
    const raw = window.localStorage.getItem(CMS_STORAGE_KEY);
    if (!raw) return DEFAULT_CMS_DATA;
    const parsed = JSON.parse(raw) as Partial<VanvitaCmsData>;
    return {
      specialists: Array.isArray(parsed.specialists)
        ? parsed.specialists
        : DEFAULT_CMS_DATA.specialists,
      yogaStyles: Array.isArray(parsed.yogaStyles)
        ? parsed.yogaStyles
        : DEFAULT_CMS_DATA.yogaStyles,
      programmes: Array.isArray(parsed.programmes)
        ? parsed.programmes
        : DEFAULT_CMS_DATA.programmes,
      faqs: Array.isArray(parsed.faqs) ? parsed.faqs : DEFAULT_CMS_DATA.faqs,
      blogPosts: Array.isArray(parsed.blogPosts)
        ? parsed.blogPosts
        : DEFAULT_CMS_DATA.blogPosts,
      siteContent: {
        ...DEFAULT_CMS_DATA.siteContent,
        ...(parsed.siteContent || {}),
      },
    };
  } catch {
    return DEFAULT_CMS_DATA;
  }
}

export function slugifyId(input: string, prefix = 'item'): string {
  const clean = input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return clean || `${prefix}-${Date.now().toString(36)}`;
}

export function compressImageFileToDataUrl(
  file: File,
  maxWidth = 960,
  quality = 0.84
): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read selected image file.'));
    reader.onload = () => {
      const result = reader.result;
      if (typeof result !== 'string') {
        reject(new Error('Invalid image encoding.'));
        return;
      }
      const img = new Image();
      img.onerror = () => reject(new Error('Unsupported or corrupted image file.'));
      img.onload = () => {
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        const targetW = Math.max(1, Math.round(img.width * scale));
        const targetH = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = targetW;
        canvas.height = targetH;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(result);
          return;
        }
        ctx.drawImage(img, 0, 0, targetW, targetH);
        const compressed = canvas.toDataURL('image/jpeg', quality);
        resolve(compressed);
      };
      img.src = result;
    };
    reader.readAsDataURL(file);
  });
}

export function VanvitaCmsProvider({
  children,
  initialSpecialists,
}: {
  children: React.ReactNode;
  initialSpecialists?: MasterTeacher[];
}) {
  const specialistsFromServer = initialSpecialists;
  // Start from the defaults so the server render and first client render match
  // (no hydration mismatch), then load any locally-saved edits after mount.
  const [cms, setCms] = useState<VanvitaCmsData>(() =>
    specialistsFromServer
      ? { ...DEFAULT_CMS_DATA, specialists: specialistsFromServer }
      : DEFAULT_CMS_DATA
  );
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const loaded = loadInitialCmsData();
    setCms(
      specialistsFromServer
        ? { ...loaded, specialists: specialistsFromServer }
        : loaded
    );
    setHydrated(true);
  }, [specialistsFromServer]);

  useEffect(() => {
    if (!hydrated) return; // never overwrite saved edits with defaults
    try {
      window.localStorage.setItem(CMS_STORAGE_KEY, JSON.stringify(cms));
    } catch {
      // Ignore quota exceeded warnings silently; UI provides JSON export
    }
  }, [cms, hydrated]);

  const addSpecialist: VanvitaCmsContextValue['addSpecialist'] = (input) => {
    const baseId = input.id || slugifyId(input.name, 'specialist');
    const uniqueId = cms.specialists.some((s) => s.id === baseId)
      ? `${baseId}-${Date.now().toString(36).slice(-4)}`
      : baseId;
    const created: MasterTeacher = { ...input, id: uniqueId };
    setCms((prev) => ({ ...prev, specialists: [...prev.specialists, created] }));
    return created;
  };

  const updateSpecialist: VanvitaCmsContextValue['updateSpecialist'] = (id, patch) => {
    setCms((prev) => ({
      ...prev,
      specialists: prev.specialists.map((s) => (s.id === id ? { ...s, ...patch } : s)),
    }));
  };

  const deleteSpecialist: VanvitaCmsContextValue['deleteSpecialist'] = (id) => {
    setCms((prev) => ({
      ...prev,
      specialists: prev.specialists.filter((s) => s.id !== id),
    }));
  };

  const addYogaStyle: VanvitaCmsContextValue['addYogaStyle'] = (input) => {
    const baseId = input.id || slugifyId(input.name, 'style');
    const uniqueId = cms.yogaStyles.some((s) => s.id === baseId)
      ? `${baseId}-${Date.now().toString(36).slice(-4)}`
      : baseId;
    const created: YogaStyleOffer = { ...input, id: uniqueId };
    setCms((prev) => ({ ...prev, yogaStyles: [...prev.yogaStyles, created] }));
    return created;
  };

  const updateYogaStyle: VanvitaCmsContextValue['updateYogaStyle'] = (id, patch) => {
    setCms((prev) => ({
      ...prev,
      yogaStyles: prev.yogaStyles.map((s) => (s.id === id ? { ...s, ...patch } : s)),
    }));
  };

  const deleteYogaStyle: VanvitaCmsContextValue['deleteYogaStyle'] = (id) => {
    setCms((prev) => ({
      ...prev,
      yogaStyles: prev.yogaStyles.filter((s) => s.id !== id),
    }));
  };

  const addProgramme: VanvitaCmsContextValue['addProgramme'] = (input) => {
    const baseId = input.id || slugifyId(input.title, 'prog');
    const uniqueId = cms.programmes.some((p) => p.id === baseId)
      ? `${baseId}-${Date.now().toString(36).slice(-4)}`
      : baseId;
    const created: OnlineProgramme = { ...input, id: uniqueId };
    setCms((prev) => ({ ...prev, programmes: [...prev.programmes, created] }));
    return created;
  };

  const updateProgramme: VanvitaCmsContextValue['updateProgramme'] = (id, patch) => {
    setCms((prev) => ({
      ...prev,
      programmes: prev.programmes.map((p) => (p.id === id ? { ...p, ...patch } : p)),
    }));
  };

  const deleteProgramme: VanvitaCmsContextValue['deleteProgramme'] = (id) => {
    setCms((prev) => ({
      ...prev,
      programmes: prev.programmes.filter((p) => p.id !== id),
    }));
  };

  const addFaq: VanvitaCmsContextValue['addFaq'] = (input) => {
    const uniqueId = input.id || `faq-${Date.now().toString(36)}`;
    const created: FaqItem = { ...input, id: uniqueId };
    setCms((prev) => ({ ...prev, faqs: [...prev.faqs, created] }));
    return created;
  };

  const updateFaq: VanvitaCmsContextValue['updateFaq'] = (id, patch) => {
    setCms((prev) => ({
      ...prev,
      faqs: prev.faqs.map((f) => (f.id === id ? { ...f, ...patch } : f)),
    }));
  };

  const deleteFaq: VanvitaCmsContextValue['deleteFaq'] = (id) => {
    setCms((prev) => ({
      ...prev,
      faqs: prev.faqs.filter((f) => f.id !== id),
    }));
  };

  const addBlogPost: VanvitaCmsContextValue['addBlogPost'] = (input) => {
    const baseId = input.id || slugifyId(input.title, 'post');
    const uniqueId = cms.blogPosts.some((b) => b.id === baseId)
      ? `${baseId}-${Date.now().toString(36).slice(-4)}`
      : baseId;
    const created: BlogPost = { ...input, id: uniqueId };
    setCms((prev) => ({ ...prev, blogPosts: [created, ...prev.blogPosts] }));
    return created;
  };

  const updateBlogPost: VanvitaCmsContextValue['updateBlogPost'] = (id, patch) => {
    setCms((prev) => ({
      ...prev,
      blogPosts: prev.blogPosts.map((b) => (b.id === id ? { ...b, ...patch } : b)),
    }));
  };

  const deleteBlogPost: VanvitaCmsContextValue['deleteBlogPost'] = (id) => {
    setCms((prev) => ({
      ...prev,
      blogPosts: prev.blogPosts.filter((b) => b.id !== id),
    }));
  };

  const updateSiteContent: VanvitaCmsContextValue['updateSiteContent'] = (patch) => {
    setCms((prev) => ({
      ...prev,
      siteContent: { ...prev.siteContent, ...patch },
    }));
  };

  const importCmsJson: VanvitaCmsContextValue['importCmsJson'] = (rawJson) => {
    try {
      const parsed = JSON.parse(rawJson) as Partial<VanvitaCmsData>;
      if (!parsed || typeof parsed !== 'object') {
        return { ok: false, error: 'Invalid JSON structure.' };
      }
      setCms({
        specialists: specialistsFromServer
          ? specialistsFromServer
          : Array.isArray(parsed.specialists)
            ? parsed.specialists
            : DEFAULT_CMS_DATA.specialists,
        yogaStyles: Array.isArray(parsed.yogaStyles)
          ? parsed.yogaStyles
          : DEFAULT_CMS_DATA.yogaStyles,
        programmes: Array.isArray(parsed.programmes)
          ? parsed.programmes
          : DEFAULT_CMS_DATA.programmes,
        faqs: Array.isArray(parsed.faqs) ? parsed.faqs : DEFAULT_CMS_DATA.faqs,
        blogPosts: Array.isArray(parsed.blogPosts)
          ? parsed.blogPosts
          : DEFAULT_CMS_DATA.blogPosts,
        siteContent: {
          ...DEFAULT_CMS_DATA.siteContent,
          ...(parsed.siteContent || {}),
        },
      });
      return { ok: true };
    } catch (err) {
      return {
        ok: false,
        error: err instanceof Error ? err.message : 'Failed to parse JSON backup.',
      };
    }
  };

  const resetToDefaults = () => {
    setCms(
      specialistsFromServer
        ? { ...DEFAULT_CMS_DATA, specialists: specialistsFromServer }
        : DEFAULT_CMS_DATA
    );
    try {
      window.localStorage.removeItem(CMS_STORAGE_KEY);
    } catch {}
  };

  return (
    <VanvitaCmsContext.Provider
      value={{
        cms,
        addSpecialist,
        updateSpecialist,
        deleteSpecialist,
        addYogaStyle,
        updateYogaStyle,
        deleteYogaStyle,
        addProgramme,
        updateProgramme,
        deleteProgramme,
        addFaq,
        updateFaq,
        deleteFaq,
        addBlogPost,
        updateBlogPost,
        deleteBlogPost,
        updateSiteContent,
        importCmsJson,
        resetToDefaults,
      }}
    >
      {children}
    </VanvitaCmsContext.Provider>
  );
}

export function useVanvitaCms(): VanvitaCmsContextValue {
  const ctx = useContext(VanvitaCmsContext);
  if (!ctx) {
    throw new Error('useVanvitaCms must be used inside a VanvitaCmsProvider');
  }
  return ctx;
}
