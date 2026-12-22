'use client';

import React, { useRef, useState } from 'react';
import {
  BookOpen,
  Check,
  Download,
  Edit3,
  ExternalLink,
  HelpCircle,
  ImagePlus,
  Lock,
  Plus,
  RotateCcw,
  Settings2,
  ShieldCheck,
  Sparkles,
  Trash2,
  Upload,
  Users,
} from 'lucide-react';
import {
  compressImageFileToDataUrl,
  slugifyId,
  useVanvitaCms,
} from '../context/VanvitaCmsContext';
import { ABOUT_LEAD_PORTRAIT_IMAGE, HERWAY_SANCTUARY_IMAGE } from '../data/vanvitaData';
import {
  BlogCategory,
  BlogPost,
  FaqItem,
  MasterTeacher,
  OnlineProgramme,
  PageRoute,
  YogaStyleCategory,
  YogaStyleOffer,
} from '../types/vanvita';
import { ResilientImage } from './ResilientImage';
import { SectionEntrance } from './RevealOnScroll';

interface StudioAdminPanelProps {
  onNavigate: (page: PageRoute) => void;
}

type AdminTab = 'specialists' | 'blog' | 'styles' | 'programmes' | 'content';

const SESSION_UNLOCK_KEY = 'vanvita_studio_unlocked_v1';

const STYLE_CATEGORY_OPTIONS: YogaStyleCategory[] = [
  'Foundation & flow',
  'Calm & recovery',
  'Breath practices',
  'Applied & special focus',
];

const BLOG_CATEGORY_OPTIONS: BlogCategory[] = [
  'Breathwork',
  'Mind & Nervous System',
  'Posture & Mobility',
  'HerWAY Motherhood',
  'Retreats & Philosophy',
];

export function StudioAdminPanel({ onNavigate }: StudioAdminPanelProps) {
  const {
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
  } = useVanvitaCms();

  const [unlocked, setUnlocked] = useState<boolean>(() => {
    try {
      return window.sessionStorage.getItem(SESSION_UNLOCK_KEY) === '1';
    } catch {
      return false;
    }
  });
  const [passcodeInput, setPasscodeInput] = useState('');
  const [authError, setAuthError] = useState('');
  const [activeTab, setActiveTab] = useState<AdminTab>('specialists');
  const [statusNotice, setStatusNotice] = useState<string | null>(null);

  const flashNotice = (msg: string) => {
    setStatusNotice(msg);
    window.setTimeout(() => {
      setStatusNotice((curr) => (curr === msg ? null : curr));
    }, 3200);
  };

  // --- Specialist Form State ---
  const [editingSpecId, setEditingSpecId] = useState<string | null>(null);
  const [specForm, setSpecForm] = useState({
    name: '',
    role: '',
    baseCity: 'London',
    timezone: 'Europe/London',
    lineage: '',
    languages: 'English',
    specialties: 'Hatha Yoga, Breathwork',
    yearsExperience: 10,
    availabilityNote: 'Available for Europe & USA live sessions',
    bio: '',
    imageUrl: ABOUT_LEAD_PORTRAIT_IMAGE,
  });
  const specFileRef = useRef<HTMLInputElement>(null);

  // --- Blog Form State ---
  const [editingPostId, setEditingPostId] = useState<string | null>(null);
  const [blogForm, setBlogForm] = useState<{
    title: string;
    category: BlogCategory;
    excerpt: string;
    content: string;
    coverImage: string;
    authorMasterId: string;
    publishedDate: string;
    readTime: string;
    featured: boolean;
    published: boolean;
  }>({
    title: '',
    category: 'Breathwork',
    excerpt: '',
    content: '',
    coverImage: HERWAY_SANCTUARY_IMAGE,
    authorMasterId: cms.specialists[0]?.id || '',
    publishedDate: new Date().toLocaleDateString('en-US', {
      month: 'short',
      day: '2-digit',
      year: 'numeric',
    }),
    readTime: '4 min read',
    featured: false,
    published: true,
  });
  const blogFileRef = useRef<HTMLInputElement>(null);

  // --- Yoga Style Form State ---
  const [editingStyleId, setEditingStyleId] = useState<string | null>(null);
  const [styleForm, setStyleForm] = useState<{
    name: string;
    category: YogaStyleCategory;
    bestFor: string;
    description: string;
    fitsProgrammes: string;
    recommendedMasterId: string;
  }>({
    name: '',
    category: 'Foundation & flow',
    bestFor: '',
    description: '',
    fitsProgrammes: 'Live group classes · 1:1 coaching',
    recommendedMasterId: cms.specialists[0]?.id || '',
  });

  // --- Programme & FAQ Form States ---
  const [editingProgId, setEditingProgId] = useState<string | null>(null);
  const [progForm, setProgForm] = useState<{
    durationTag: string;
    title: string;
    summary: string;
    format: string;
    idealFor: string;
    tint: OnlineProgramme['tint'];
  }>({
    durationTag: '14-Day Pathway',
    title: '',
    summary: '',
    format: 'Live EU/US sessions + replays',
    idealFor: '',
    tint: 'ember',
  });

  const [editingFaqId, setEditingFaqId] = useState<string | null>(null);
  const [faqForm, setFaqForm] = useState({ question: '', answer: '' });

  const backupImportRef = useRef<HTMLInputElement>(null);

  const handleUnlock = (e: React.FormEvent) => {
    e.preventDefault();
    if (passcodeInput.trim() === cms.siteContent.adminPasscode) {
      setUnlocked(true);
      setAuthError('');
      try {
        window.sessionStorage.setItem(SESSION_UNLOCK_KEY, '1');
      } catch {}
    } else {
      setAuthError('Incorrect studio passcode. Please check and try again.');
    }
  };

  const handleLock = () => {
    setUnlocked(false);
    setPasscodeInput('');
    try {
      window.sessionStorage.removeItem(SESSION_UNLOCK_KEY);
    } catch {}
  };

  // --- Specialist Handlers ---
  const handleSpecPhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await compressImageFileToDataUrl(file, 840, 0.85);
      setSpecForm((prev) => ({ ...prev, imageUrl: dataUrl }));
      flashNotice('Specialist photo loaded cleanly.');
    } catch (err) {
      flashNotice(err instanceof Error ? err.message : 'Failed to load photo.');
    } finally {
      e.target.value = '';
    }
  };

  const startEditSpecialist = (s: MasterTeacher) => {
    setEditingSpecId(s.id);
    setSpecForm({
      name: s.name,
      role: s.role,
      baseCity: s.baseCity,
      timezone: s.timezone,
      lineage: s.lineage,
      languages: s.languages.join(', '),
      specialties: s.specialties.join(', '),
      yearsExperience: s.yearsExperience,
      availabilityNote: s.availabilityNote,
      bio: s.bio,
      imageUrl: s.imageUrl,
    });
  };

  const resetSpecForm = () => {
    setEditingSpecId(null);
    setSpecForm({
      name: '',
      role: '',
      baseCity: 'London',
      timezone: 'Europe/London',
      lineage: '',
      languages: 'English',
      specialties: 'Hatha Yoga, Breathwork',
      yearsExperience: 10,
      availabilityNote: 'Available for Europe & USA live sessions',
      bio: '',
      imageUrl: ABOUT_LEAD_PORTRAIT_IMAGE,
    });
  };

  const handleSaveSpecialist = (e: React.FormEvent) => {
    e.preventDefault();
    if (!specForm.name.trim() || !specForm.role.trim()) {
      flashNotice('Please enter specialist name and role.');
      return;
    }
    const payload = {
      name: specForm.name.trim(),
      role: specForm.role.trim(),
      baseCity: specForm.baseCity.trim() || 'London',
      timezone: specForm.timezone.trim() || 'Europe/London',
      lineage: specForm.lineage.trim() || 'Classical Yoga & Mindful Movement',
      languages: specForm.languages
        .split(',')
        .map((x) => x.trim())
        .filter(Boolean),
      specialties: specForm.specialties
        .split(',')
        .map((x) => x.trim())
        .filter(Boolean),
      yearsExperience: Math.max(1, Number(specForm.yearsExperience) || 5),
      availabilityNote:
        specForm.availabilityNote.trim() || 'Available for live online sessions',
      bio:
        specForm.bio.trim() ||
        'Experienced VANVITA specialist guiding practical yoga, breathwork, and steady everyday wellbeing.',
      imageUrl: specForm.imageUrl.trim() || ABOUT_LEAD_PORTRAIT_IMAGE,
      imageAlt: `${specForm.name.trim()} — VANVITA Wellbeing Specialist`,
    };

    if (editingSpecId) {
      updateSpecialist(editingSpecId, payload);
      flashNotice(`Updated specialist: ${payload.name}`);
    } else {
      addSpecialist(payload);
      flashNotice(`Registered new specialist: ${payload.name}`);
    }
    resetSpecForm();
  };

  // --- Blog Handlers ---
  const handleBlogCoverUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await compressImageFileToDataUrl(file, 1100, 0.84);
      setBlogForm((prev) => ({ ...prev, coverImage: dataUrl }));
      flashNotice('Blog cover image uploaded.');
    } catch (err) {
      flashNotice(err instanceof Error ? err.message : 'Could not load image.');
    } finally {
      e.target.value = '';
    }
  };

  const startEditPost = (post: BlogPost) => {
    setEditingPostId(post.id);
    setBlogForm({
      title: post.title,
      category: post.category,
      excerpt: post.excerpt,
      content: post.content,
      coverImage: post.coverImage,
      authorMasterId: post.authorMasterId,
      publishedDate: post.publishedDate,
      readTime: post.readTime,
      featured: Boolean(post.featured),
      published: post.published,
    });
  };

  const resetBlogForm = () => {
    setEditingPostId(null);
    setBlogForm({
      title: '',
      category: 'Breathwork',
      excerpt: '',
      content: '',
      coverImage: HERWAY_SANCTUARY_IMAGE,
      authorMasterId: cms.specialists[0]?.id || '',
      publishedDate: new Date().toLocaleDateString('en-US', {
        month: 'short',
        day: '2-digit',
        year: 'numeric',
      }),
      readTime: '4 min read',
      featured: false,
      published: true,
    });
  };

  const handleSaveBlogPost = (e: React.FormEvent) => {
    e.preventDefault();
    if (!blogForm.title.trim() || !blogForm.content.trim()) {
      flashNotice('Please enter an article title and body content.');
      return;
    }
    const payload = {
      title: blogForm.title.trim(),
      slug: slugifyId(blogForm.title, 'article'),
      category: blogForm.category,
      excerpt:
        blogForm.excerpt.trim() ||
        blogForm.content.trim().slice(0, 150) + '...',
      content: blogForm.content.trim(),
      coverImage: blogForm.coverImage.trim() || HERWAY_SANCTUARY_IMAGE,
      coverAlt: `${blogForm.title.trim()} — VANVITA Journal`,
      authorMasterId: blogForm.authorMasterId || cms.specialists[0]?.id || '',
      publishedDate: blogForm.publishedDate.trim() || 'Today',
      readTime: blogForm.readTime.trim() || '4 min read',
      featured: blogForm.featured,
      published: blogForm.published,
    };

    if (editingPostId) {
      updateBlogPost(editingPostId, payload);
      flashNotice(`Updated article: ${payload.title}`);
    } else {
      addBlogPost(payload);
      flashNotice(`Published new journal post: ${payload.title}`);
    }
    resetBlogForm();
  };

  // --- Yoga Style Handlers ---
  const startEditStyle = (style: YogaStyleOffer) => {
    setEditingStyleId(style.id);
    setStyleForm({
      name: style.name,
      category: style.category,
      bestFor: style.bestFor,
      description: style.description,
      fitsProgrammes: style.fitsProgrammes,
      recommendedMasterId: style.recommendedMasterId,
    });
  };

  const resetStyleForm = () => {
    setEditingStyleId(null);
    setStyleForm({
      name: '',
      category: 'Foundation & flow',
      bestFor: '',
      description: '',
      fitsProgrammes: 'Live group classes · 1:1 coaching',
      recommendedMasterId: cms.specialists[0]?.id || '',
    });
  };

  const handleSaveStyle = (e: React.FormEvent) => {
    e.preventDefault();
    if (!styleForm.name.trim()) {
      flashNotice('Please enter a yoga style name.');
      return;
    }
    const payload = {
      name: styleForm.name.trim(),
      category: styleForm.category,
      bestFor: styleForm.bestFor.trim() || 'Daily balance',
      description:
        styleForm.description.trim() ||
        'Guided breath-led yoga practice tailored for steady daily wellbeing.',
      fitsProgrammes: styleForm.fitsProgrammes.trim() || 'Live group classes',
      recommendedMasterId:
        styleForm.recommendedMasterId || cms.specialists[0]?.id || '',
    };
    if (editingStyleId) {
      updateYogaStyle(editingStyleId, payload);
      flashNotice(`Updated yoga style: ${payload.name}`);
    } else {
      addYogaStyle(payload);
      flashNotice(`Added yoga style: ${payload.name}`);
    }
    resetStyleForm();
  };

  // --- Programme & FAQ Handlers ---
  const handleSaveProgramme = (e: React.FormEvent) => {
    e.preventDefault();
    if (!progForm.title.trim()) {
      flashNotice('Please enter a programme title.');
      return;
    }
    const payload = {
      durationTag: progForm.durationTag.trim() || 'Guided Pathway',
      title: progForm.title.trim(),
      summary:
        progForm.summary.trim() ||
        'Structured live and recorded guidance built around everyday schedules.',
      format: progForm.format.trim() || 'Live EU/US slots + replays',
      idealFor: progForm.idealFor.trim() || 'Members seeking calm weekly structure',
      tint: progForm.tint,
    };
    if (editingProgId) {
      updateProgramme(editingProgId, payload);
      flashNotice(`Updated programme: ${payload.title}`);
    } else {
      addProgramme(payload);
      flashNotice(`Added programme: ${payload.title}`);
    }
    setEditingProgId(null);
    setProgForm({
      durationTag: '14-Day Pathway',
      title: '',
      summary: '',
      format: 'Live EU/US sessions + replays',
      idealFor: '',
      tint: 'ember',
    });
  };

  const handleSaveFaq = (e: React.FormEvent) => {
    e.preventDefault();
    if (!faqForm.question.trim() || !faqForm.answer.trim()) {
      flashNotice('Please enter both a question and an answer.');
      return;
    }
    if (editingFaqId) {
      updateFaq(editingFaqId, {
        question: faqForm.question.trim(),
        answer: faqForm.answer.trim(),
      });
      flashNotice('FAQ updated.');
    } else {
      addFaq({
        question: faqForm.question.trim(),
        answer: faqForm.answer.trim(),
      });
      flashNotice('Added new FAQ.');
    }
    setEditingFaqId(null);
    setFaqForm({ question: '', answer: '' });
  };

  // --- Export / Import JSON Backup ---
  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(cms, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `vanvita-studio-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    flashNotice('Studio JSON backup downloaded.');
  };

  const handleImportJsonFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== 'string') return;
      const res = importCmsJson(reader.result);
      flashNotice(res.ok ? 'Backup restored successfully!' : res.error || 'Import error.');
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  // Lock screen gate
  if (!unlocked) {
    return (
      <SectionEntrance id="admin" className="py-16 lg:py-24">
        <div className="max-w-md mx-auto px-6">
          <div className="bg-white rounded-[2.25rem] border border-[#D8CEC4] soft-card-shadow p-8 sm:p-10 text-center">
            <div className="w-14 h-14 rounded-2xl bg-[#752D43] text-[#FAF6F3] flex items-center justify-center mx-auto mb-5">
              <Lock className="w-6 h-6" />
            </div>
            <p className="font-display tracking-[0.16em] uppercase text-[11.5px] font-semibold text-[#752D43] mb-2">
              VANVITA Official Product Console
            </p>
            <h1 className="font-serif text-[28px] text-[#3B2314] mb-2">
              Studio Admin Panel
            </h1>
            <p className="text-[13.5px] leading-relaxed text-[#6E5343] mb-6">
              Register yoga specialists with portraits, publish Journal articles, edit yoga
              styles &amp; website copy in real time.
            </p>

            <form onSubmit={handleUnlock} className="space-y-4 text-left">
              <div>
                <label
                  htmlFor="studio-passcode"
                  className="block text-[12.5px] font-medium text-[#51372E] mb-1.5"
                >
                  Studio Passcode
                </label>
                <input
                  id="studio-passcode"
                  type="password"
                  value={passcodeInput}
                  onChange={(e) => setPasscodeInput(e.target.value)}
                  placeholder="Enter passcode..."
                  className="w-full px-4 py-3 rounded-xl bg-[#FAF6F3] border border-[#D8CEC4] text-[14px] text-[#3B2314] focus:outline-2 focus:outline-[#752D43]"
                />
                <p className="text-[11.5px] text-[#8A7367] mt-1.5">
                  Default passcode: <code className="font-mono text-[#752D43]">vanvita2026</code> (changeable inside Settings)
                </p>
              </div>

              {authError && (
                <p className="text-[12.5px] font-medium text-[#752D43]">{authError}</p>
              )}

              <button
                type="submit"
                className="w-full py-3 rounded-full bg-[#752D43] hover:bg-[#5A1E31] text-[#FAF6F3] text-[14px] font-medium transition-colors cursor-pointer"
              >
                Unlock Studio Panel
              </button>
            </form>
          </div>
        </div>
      </SectionEntrance>
    );
  }

  return (
    <SectionEntrance id="admin" className="py-10 lg:py-16">
      <div className="max-w-6xl mx-auto px-6">
        {/* Studio Header Bar */}
        <div className="bg-[#752D43] text-[#FAF6F3] rounded-[2.25rem] p-6 sm:p-8 mb-8 shadow-[0_16px_40px_rgba(117,45,67,0.22)]">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div>
              <div className="inline-flex items-center gap-1.5 text-[11.5px] font-display tracking-[0.18em] uppercase text-[#FF9EBA] mb-2">
                <ShieldCheck className="w-4 h-4" />
                <span>VANVITA Studio Management Console</span>
              </div>
              <h1 className="font-serif text-[28px] sm:text-[36px] font-normal leading-tight">
                Live Specialists, Content &amp; Journal CMS
              </h1>
              <p className="text-[13.5px] text-[#F2EAE5]/85 mt-1">
                Changes save automatically to your browser storage and update the live site
                immediately. Use Backup &amp; Export to save portable JSON snapshots anytime.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => onNavigate('home')}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white/15 hover:bg-white/25 text-[12.5px] font-medium text-[#FAF6F3] transition-colors cursor-pointer"
              >
                <span>View Home</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('blog')}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white/15 hover:bg-white/25 text-[12.5px] font-medium text-[#FAF6F3] transition-colors cursor-pointer"
              >
                <span>View Journal</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={handleLock}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#FAF6F3] text-[#752D43] hover:bg-white text-[12.5px] font-semibold transition-colors cursor-pointer"
              >
                <Lock className="w-3.5 h-3.5" />
                <span>Lock</span>
              </button>
            </div>
          </div>

          {statusNotice && (
            <div className="mt-5 px-4 py-2.5 rounded-xl bg-white/15 border border-white/25 text-[13px] font-medium text-white flex items-center gap-2">
              <Check className="w-4 h-4 text-[#FF9EBA]" />
              <span>{statusNotice}</span>
            </div>
          )}
        </div>

        {/* Navigation Tabs */}
        <div className="flex flex-wrap items-center gap-2 mb-8">
          {(
            [
              {
                id: 'specialists',
                label: `Specialists (${cms.specialists.length})`,
                icon: Users,
              },
              {
                id: 'blog',
                label: `Journal / Blog (${cms.blogPosts.length})`,
                icon: BookOpen,
              },
              {
                id: 'styles',
                label: `Yoga Styles (${cms.yogaStyles.length})`,
                icon: Sparkles,
              },
              {
                id: 'programmes',
                label: `Programmes & FAQs (${cms.programmes.length + cms.faqs.length})`,
                icon: HelpCircle,
              },
              {
                id: 'content',
                label: 'Website Copy & Backup',
                icon: Settings2,
              },
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-[13px] font-medium border transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-[#51372E] border-[#51372E] text-[#FAF6F3]'
                    : 'bg-white border-[#D8CEC4] text-[#51372E] hover:border-[#752D43]/40'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* ================= TAB 1: SPECIALISTS ================= */}
        {activeTab === 'specialists' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Register / Edit Specialist Form */}
            <form
              onSubmit={handleSaveSpecialist}
              className="lg:col-span-5 bg-white rounded-[2rem] border border-[#D8CEC4] soft-card-shadow p-6 sm:p-7 space-y-4"
            >
              <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#E8E0D7]">
                <h2 className="font-serif text-[22px] text-[#3B2314]">
                  {editingSpecId ? 'Edit Specialist' : 'Register Yoga Specialist'}
                </h2>
                {editingSpecId && (
                  <button
                    type="button"
                    onClick={resetSpecForm}
                    className="text-[12px] font-medium text-[#752D43] hover:underline cursor-pointer"
                  >
                    + New Instead
                  </button>
                )}
              </div>

              {/* Photo Upload + Preview */}
              <div className="flex items-center gap-4 p-3.5 rounded-2xl bg-[#FAF6F3] border border-[#E8E0D7]">
                <div className="w-16 h-16 rounded-2xl overflow-hidden bg-[#EAE1DA] border border-[#D8CEC4] shrink-0">
                  <ResilientImage
                    src={specForm.imageUrl}
                    alt="Specialist preview"
                    fallbackTitle={specForm.name || 'Specialist'}
                    className="w-full h-full object-cover object-[50%_20%]"
                  />
                </div>
                <div className="flex-1 min-w-0 space-y-2">
                  <input
                    ref={specFileRef}
                    type="file"
                    accept="image/*"
                    onChange={handleSpecPhotoUpload}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => specFileRef.current?.click()}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#752D43] hover:bg-[#5A1E31] text-[#FAF6F3] text-[12px] font-medium transition-colors cursor-pointer"
                  >
                    <ImagePlus className="w-3.5 h-3.5" />
                    <span>Upload Photo</span>
                  </button>
                  <input
                    type="text"
                    value={specForm.imageUrl}
                    onChange={(e) =>
                      setSpecForm((p) => ({ ...p, imageUrl: e.target.value }))
                    }
                    placeholder="Or paste image URL..."
                    className="w-full px-3 py-1.5 rounded-lg bg-white border border-[#D8CEC4] text-[11.5px] text-[#3B2314]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[12px] font-medium text-[#51372E] mb-1">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={specForm.name}
                    onChange={(e) =>
                      setSpecForm((p) => ({ ...p, name: e.target.value }))
                    }
                    placeholder="e.g. Meera Kapoor"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF6F3] border border-[#D8CEC4] text-[13.5px]"
                  />
                </div>
                <div>
                  <label className="block text-[12px] font-medium text-[#51372E] mb-1">
                    Years Experience
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={60}
                    value={specForm.yearsExperience}
                    onChange={(e) =>
                      setSpecForm((p) => ({
                        ...p,
                        yearsExperience: Number(e.target.value),
                      }))
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF6F3] border border-[#D8CEC4] text-[13.5px]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[12px] font-medium text-[#51372E] mb-1">
                  Title &amp; Specialty Role *
                </label>
                <input
                  type="text"
                  required
                  value={specForm.role}
                  onChange={(e) =>
                    setSpecForm((p) => ({ ...p, role: e.target.value }))
                  }
                  placeholder="e.g. Senior Specialist · Iyengar & Spine Alignment"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF6F3] border border-[#D8CEC4] text-[13.5px]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[12px] font-medium text-[#51372E] mb-1">
                    Base City
                  </label>
                  <input
                    type="text"
                    value={specForm.baseCity}
                    onChange={(e) =>
                      setSpecForm((p) => ({ ...p, baseCity: e.target.value }))
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF6F3] border border-[#D8CEC4] text-[13.5px]"
                  />
                </div>
                <div>
                  <label className="block text-[12px] font-medium text-[#51372E] mb-1">
                    Languages (comma-separated)
                  </label>
                  <input
                    type="text"
                    value={specForm.languages}
                    onChange={(e) =>
                      setSpecForm((p) => ({ ...p, languages: e.target.value }))
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF6F3] border border-[#D8CEC4] text-[13.5px]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[12px] font-medium text-[#51372E] mb-1">
                  Specialties / Yoga Forms (comma-separated)
                </label>
                <input
                  type="text"
                  value={specForm.specialties}
                  onChange={(e) =>
                    setSpecForm((p) => ({ ...p, specialties: e.target.value }))
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF6F3] border border-[#D8CEC4] text-[13.5px]"
                />
              </div>

              <div>
                <label className="block text-[12px] font-medium text-[#51372E] mb-1">
                  Lineage &amp; Training
                </label>
                <input
                  type="text"
                  value={specForm.lineage}
                  onChange={(e) =>
                    setSpecForm((p) => ({ ...p, lineage: e.target.value }))
                  }
                  placeholder="e.g. Classical Hatha, Iyengar & Breathwork"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF6F3] border border-[#D8CEC4] text-[13.5px]"
                />
              </div>

              <div>
                <label className="block text-[12px] font-medium text-[#51372E] mb-1">
                  Short Biography
                </label>
                <textarea
                  rows={3}
                  value={specForm.bio}
                  onChange={(e) =>
                    setSpecForm((p) => ({ ...p, bio: e.target.value }))
                  }
                  placeholder="Share experience, focus areas, and calm approach..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF6F3] border border-[#D8CEC4] text-[13.5px]"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-full bg-[#752D43] hover:bg-[#5A1E31] text-[#FAF6F3] text-[13.5px] font-medium transition-colors cursor-pointer inline-flex items-center justify-center gap-2"
              >
                <Plus className="w-4 h-4" />
                <span>
                  {editingSpecId ? 'Save Specialist Changes' : 'Register Specialist'}
                </span>
              </button>
            </form>

            {/* Existing Specialists Directory */}
            <div className="lg:col-span-7 space-y-4">
              {cms.specialists.map((s) => (
                <div
                  key={s.id}
                  className="bg-white rounded-[1.75rem] border border-[#D8CEC4] soft-card-shadow p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="flex items-start gap-4 min-w-0">
                    <div className="w-16 h-16 rounded-2xl overflow-hidden bg-[#EAE1DA] border border-[#D8CEC4] shrink-0">
                      <ResilientImage
                        src={s.imageUrl}
                        alt={s.imageAlt}
                        fallbackTitle={s.name}
                        className="w-full h-full object-cover object-[50%_20%]"
                      />
                    </div>
                    <div className="min-w-0">
                      <h3 className="text-[17px] font-medium text-[#3B2314]">
                        {s.name}
                      </h3>
                      <p className="text-[13px] text-[#752D43] font-medium">
                        {s.role}
                      </p>
                      <p className="text-[12px] text-[#6E5343] mt-0.5">
                        {s.baseCity} · {s.yearsExperience} yrs · {s.languages.join(', ')}
                      </p>
                      <div className="flex flex-wrap gap-1.5 mt-2">
                        {s.specialties.map((sp) => (
                          <span
                            key={sp}
                            className="px-2 py-0.5 rounded-full bg-[#FAF6F3] border border-[#E8E0D7] text-[11px] text-[#51372E]"
                          >
                            {sp}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                    <button
                      type="button"
                      onClick={() => startEditSpecialist(s)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#FAF6F3] hover:bg-[#EAE1DA] border border-[#D8CEC4] text-[12px] font-medium text-[#3B2314] cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      <span>Edit</span>
                    </button>
                    <button
                      type="button"
                      disabled={cms.specialists.length <= 1}
                      onClick={() => {
                        if (cms.specialists.length <= 1) return;
                        deleteSpecialist(s.id);
                        if (editingSpecId === s.id) resetSpecForm();
                        flashNotice(`Removed specialist: ${s.name}`);
                      }}
                      title={
                        cms.specialists.length <= 1
                          ? 'Keep at least one specialist'
                          : 'Remove specialist'
                      }
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#FBF0F2] hover:bg-[#F5CBD3] border border-[#752D43]/20 text-[12px] font-medium text-[#752D43] disabled:opacity-40 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Remove</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ================= TAB 2: BLOG & JOURNAL ================= */}
        {activeTab === 'blog' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <form
              onSubmit={handleSaveBlogPost}
              className="lg:col-span-6 bg-white rounded-[2rem] border border-[#D8CEC4] soft-card-shadow p-6 sm:p-7 space-y-4"
            >
              <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#E8E0D7]">
                <h2 className="font-serif text-[22px] text-[#3B2314]">
                  {editingPostId ? 'Edit Journal Essay' : 'Write New Blog Post'}
                </h2>
                {editingPostId && (
                  <button
                    type="button"
                    onClick={resetBlogForm}
                    className="text-[12px] font-medium text-[#752D43] hover:underline cursor-pointer"
                  >
                    + Write New
                  </button>
                )}
              </div>

              <div className="p-3.5 rounded-2xl bg-[#FAF6F3] border border-[#E8E0D7] space-y-3">
                <div className="aspect-[16/7] rounded-xl overflow-hidden bg-[#EAE1DA]">
                  <ResilientImage
                    src={blogForm.coverImage}
                    alt="Cover preview"
                    fallbackTitle={blogForm.title || 'Journal Cover'}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <input
                    ref={blogFileRef}
                    type="file"
                    accept="image/*"
                    onChange={handleBlogCoverUpload}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => blogFileRef.current?.click()}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#752D43] hover:bg-[#5A1E31] text-[#FAF6F3] text-[12px] font-medium cursor-pointer"
                  >
                    <ImagePlus className="w-3.5 h-3.5" />
                    <span>Upload Cover Image</span>
                  </button>
                  <input
                    type="text"
                    value={blogForm.coverImage}
                    onChange={(e) =>
                      setBlogForm((p) => ({ ...p, coverImage: e.target.value }))
                    }
                    placeholder="Or cover image URL..."
                    className="flex-1 min-w-[160px] px-3 py-1.5 rounded-lg bg-white border border-[#D8CEC4] text-[11.5px]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[12px] font-medium text-[#51372E] mb-1">
                  Article Headline *
                </label>
                <input
                  type="text"
                  required
                  value={blogForm.title}
                  onChange={(e) =>
                    setBlogForm((p) => ({ ...p, title: e.target.value }))
                  }
                  placeholder="e.g. Gentle Breathwork for Jet-Lag Recovery"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF6F3] border border-[#D8CEC4] text-[13.5px]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[12px] font-medium text-[#51372E] mb-1">
                    Category
                  </label>
                  <select
                    value={blogForm.category}
                    onChange={(e) =>
                      setBlogForm((p) => ({
                        ...p,
                        category: e.target.value as BlogCategory,
                      }))
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF6F3] border border-[#D8CEC4] text-[13.5px]"
                  >
                    {BLOG_CATEGORY_OPTIONS.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[12px] font-medium text-[#51372E] mb-1">
                    Author (Registered Specialist)
                  </label>
                  <select
                    value={blogForm.authorMasterId}
                    onChange={(e) =>
                      setBlogForm((p) => ({ ...p, authorMasterId: e.target.value }))
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF6F3] border border-[#D8CEC4] text-[13.5px]"
                  >
                    {cms.specialists.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[12px] font-medium text-[#51372E] mb-1">
                    Publish Date
                  </label>
                  <input
                    type="text"
                    value={blogForm.publishedDate}
                    onChange={(e) =>
                      setBlogForm((p) => ({ ...p, publishedDate: e.target.value }))
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF6F3] border border-[#D8CEC4] text-[13.5px]"
                  />
                </div>
                <div>
                  <label className="block text-[12px] font-medium text-[#51372E] mb-1">
                    Read Time
                  </label>
                  <input
                    type="text"
                    value={blogForm.readTime}
                    onChange={(e) =>
                      setBlogForm((p) => ({ ...p, readTime: e.target.value }))
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF6F3] border border-[#D8CEC4] text-[13.5px]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[12px] font-medium text-[#51372E] mb-1">
                  Short Summary / Excerpt
                </label>
                <textarea
                  rows={2}
                  value={blogForm.excerpt}
                  onChange={(e) =>
                    setBlogForm((p) => ({ ...p, excerpt: e.target.value }))
                  }
                  placeholder="Brief 1-2 sentence hook for readers..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF6F3] border border-[#D8CEC4] text-[13.5px]"
                />
              </div>

              <div>
                <label className="block text-[12px] font-medium text-[#51372E] mb-1">
                  Full Article Content *
                </label>
                <textarea
                  rows={6}
                  required
                  value={blogForm.content}
                  onChange={(e) =>
                    setBlogForm((p) => ({ ...p, content: e.target.value }))
                  }
                  placeholder="Separate paragraphs with blank lines..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF6F3] border border-[#D8CEC4] text-[13.5px]"
                />
              </div>

              <div className="flex flex-wrap items-center gap-5 pt-1">
                <label className="inline-flex items-center gap-2 text-[13px] text-[#3B2314] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={blogForm.published}
                    onChange={(e) =>
                      setBlogForm((p) => ({ ...p, published: e.target.checked }))
                    }
                    className="accent-[#752D43]"
                  />
                  <span>Published on Journal</span>
                </label>
                <label className="inline-flex items-center gap-2 text-[13px] text-[#3B2314] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={blogForm.featured}
                    onChange={(e) =>
                      setBlogForm((p) => ({ ...p, featured: e.target.checked }))
                    }
                    className="accent-[#752D43]"
                  />
                  <span>Mark as Featured Essay</span>
                </label>
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-full bg-[#752D43] hover:bg-[#5A1E31] text-[#FAF6F3] text-[13.5px] font-medium transition-colors cursor-pointer inline-flex items-center justify-center gap-2"
              >
                <Plus className="w-4 h-4" />
                <span>
                  {editingPostId ? 'Update Journal Post' : 'Publish Blog Post'}
                </span>
              </button>
            </form>

            {/* Existing Blog Posts List */}
            <div className="lg:col-span-6 space-y-4">
              {cms.blogPosts.map((post) => (
                <div
                  key={post.id}
                  className="bg-white rounded-[1.75rem] border border-[#D8CEC4] soft-card-shadow p-5 flex flex-col sm:flex-row gap-4 justify-between"
                >
                  <div className="flex items-start gap-4 min-w-0">
                    <div className="w-20 h-16 rounded-xl overflow-hidden bg-[#EAE1DA] border border-[#D8CEC4] shrink-0">
                      <ResilientImage
                        src={post.coverImage}
                        alt={post.coverAlt}
                        fallbackTitle={post.title}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5 mb-1">
                        <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-[#FBF0F2] text-[#752D43]">
                          {post.category}
                        </span>
                        <span
                          className={`text-[11px] font-medium px-2 py-0.5 rounded-full ${
                            post.published
                              ? 'bg-[#EAE1DA] text-[#3B2314]'
                              : 'bg-amber-100 text-amber-900'
                          }`}
                        >
                          {post.published ? 'Published' : 'Draft'}
                        </span>
                      </div>
                      <h3 className="text-[15.5px] font-medium text-[#3B2314] leading-snug">
                        {post.title}
                      </h3>
                      <p className="text-[12px] text-[#6E5343] mt-1">
                        {post.publishedDate} · {post.readTime}
                      </p>
                    </div>
                  </div>

                  <div className="flex sm:flex-col items-end justify-end gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => startEditPost(post)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#FAF6F3] hover:bg-[#EAE1DA] border border-[#D8CEC4] text-[12px] font-medium text-[#3B2314] cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      <span>Edit</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        deleteBlogPost(post.id);
                        if (editingPostId === post.id) resetBlogForm();
                        flashNotice(`Deleted post: ${post.title}`);
                      }}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#FBF0F2] hover:bg-[#F5CBD3] border border-[#752D43]/20 text-[12px] font-medium text-[#752D43] cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Delete</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ================= TAB 3: YOGA STYLES ================= */}
        {activeTab === 'styles' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <form
              onSubmit={handleSaveStyle}
              className="lg:col-span-5 bg-white rounded-[2rem] border border-[#D8CEC4] soft-card-shadow p-6 sm:p-7 space-y-4"
            >
              <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#E8E0D7]">
                <h2 className="font-serif text-[22px] text-[#3B2314]">
                  {editingStyleId ? 'Edit Yoga Style' : 'Add Yoga Style'}
                </h2>
                {editingStyleId && (
                  <button
                    type="button"
                    onClick={resetStyleForm}
                    className="text-[12px] font-medium text-[#752D43] hover:underline cursor-pointer"
                  >
                    + Add New
                  </button>
                )}
              </div>

              <div>
                <label className="block text-[12px] font-medium text-[#51372E] mb-1">
                  Style Name *
                </label>
                <input
                  type="text"
                  required
                  value={styleForm.name}
                  onChange={(e) =>
                    setStyleForm((p) => ({ ...p, name: e.target.value }))
                  }
                  placeholder="e.g. Kundalini Breath & Flow"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF6F3] border border-[#D8CEC4] text-[13.5px]"
                />
              </div>

              <div>
                <label className="block text-[12px] font-medium text-[#51372E] mb-1">
                  Category Group
                </label>
                <select
                  value={styleForm.category}
                  onChange={(e) =>
                    setStyleForm((p) => ({
                      ...p,
                      category: e.target.value as YogaStyleCategory,
                    }))
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF6F3] border border-[#D8CEC4] text-[13.5px]"
                >
                  {STYLE_CATEGORY_OPTIONS.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[12px] font-medium text-[#51372E] mb-1">
                  Best For Tag
                </label>
                <input
                  type="text"
                  value={styleForm.bestFor}
                  onChange={(e) =>
                    setStyleForm((p) => ({ ...p, bestFor: e.target.value }))
                  }
                  placeholder="e.g. Posture & alignment"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF6F3] border border-[#D8CEC4] text-[13.5px]"
                />
              </div>

              <div>
                <label className="block text-[12px] font-medium text-[#51372E] mb-1">
                  Fits Programmes
                </label>
                <input
                  type="text"
                  value={styleForm.fitsProgrammes}
                  onChange={(e) =>
                    setStyleForm((p) => ({ ...p, fitsProgrammes: e.target.value }))
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF6F3] border border-[#D8CEC4] text-[13.5px]"
                />
              </div>

              <div>
                <label className="block text-[12px] font-medium text-[#51372E] mb-1">
                  Assigned Specialist
                </label>
                <select
                  value={styleForm.recommendedMasterId}
                  onChange={(e) =>
                    setStyleForm((p) => ({
                      ...p,
                      recommendedMasterId: e.target.value,
                    }))
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF6F3] border border-[#D8CEC4] text-[13.5px]"
                >
                  {cms.specialists.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[12px] font-medium text-[#51372E] mb-1">
                  Description
                </label>
                <textarea
                  rows={3}
                  value={styleForm.description}
                  onChange={(e) =>
                    setStyleForm((p) => ({ ...p, description: e.target.value }))
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF6F3] border border-[#D8CEC4] text-[13.5px]"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-full bg-[#752D43] hover:bg-[#5A1E31] text-[#FAF6F3] text-[13.5px] font-medium transition-colors cursor-pointer"
              >
                {editingStyleId ? 'Save Style Changes' : 'Add Yoga Style'}
              </button>
            </form>

            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {cms.yogaStyles.map((style) => (
                <div
                  key={style.id}
                  className="bg-white rounded-[1.5rem] border border-[#D8CEC4] soft-card-shadow p-5 flex flex-col justify-between gap-3"
                >
                  <div>
                    <span className="text-[11px] font-semibold text-[#752D43]">
                      {style.category} · {style.bestFor}
                    </span>
                    <h3 className="text-[16px] font-medium text-[#3B2314] mt-1">
                      {style.name}
                    </h3>
                    <p className="text-[12.5px] text-[#6E5343] mt-1 leading-relaxed">
                      {style.description}
                    </p>
                  </div>

                  <div className="flex items-center justify-between pt-3 border-t border-[#E8E0D7]">
                    <button
                      type="button"
                      onClick={() => startEditStyle(style)}
                      className="text-[12px] font-medium text-[#3B2314] hover:text-[#752D43] cursor-pointer"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        deleteYogaStyle(style.id);
                        if (editingStyleId === style.id) resetStyleForm();
                        flashNotice(`Removed style: ${style.name}`);
                      }}
                      className="text-[12px] font-medium text-[#752D43] hover:underline cursor-pointer"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ================= TAB 4: PROGRAMMES & FAQS ================= */}
        {activeTab === 'programmes' && (
          <div className="space-y-10">
            {/* Programmes Manager */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              <form
                onSubmit={handleSaveProgramme}
                className="lg:col-span-5 bg-white rounded-[2rem] border border-[#D8CEC4] soft-card-shadow p-6 space-y-3.5"
              >
                <h2 className="font-serif text-[21px] text-[#3B2314]">
                  {editingProgId ? 'Edit Guided Programme' : 'Add Guided Programme'}
                </h2>
                <input
                  type="text"
                  value={progForm.durationTag}
                  onChange={(e) =>
                    setProgForm((p) => ({ ...p, durationTag: e.target.value }))
                  }
                  placeholder="Badge (e.g. 21-Day Challenge)"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF6F3] border border-[#D8CEC4] text-[13.5px]"
                />
                <input
                  type="text"
                  required
                  value={progForm.title}
                  onChange={(e) =>
                    setProgForm((p) => ({ ...p, title: e.target.value }))
                  }
                  placeholder="Programme Title *"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF6F3] border border-[#D8CEC4] text-[13.5px]"
                />
                <input
                  type="text"
                  value={progForm.format}
                  onChange={(e) =>
                    setProgForm((p) => ({ ...p, format: e.target.value }))
                  }
                  placeholder="Format (e.g. 3 live sessions weekly)"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF6F3] border border-[#D8CEC4] text-[13.5px]"
                />
                <textarea
                  rows={3}
                  value={progForm.summary}
                  onChange={(e) =>
                    setProgForm((p) => ({ ...p, summary: e.target.value }))
                  }
                  placeholder="Programme summary..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF6F3] border border-[#D8CEC4] text-[13.5px]"
                />
                <button
                  type="submit"
                  className="w-full py-2.5 rounded-full bg-[#752D43] hover:bg-[#5A1E31] text-[#FAF6F3] text-[13px] font-medium cursor-pointer"
                >
                  {editingProgId ? 'Save Programme' : 'Add Programme'}
                </button>
              </form>

              <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
                {cms.programmes.map((prog) => (
                  <div
                    key={prog.id}
                    className="bg-white rounded-[1.5rem] border border-[#D8CEC4] p-5 flex flex-col justify-between gap-3"
                  >
                    <div>
                      <span className="text-[11px] font-semibold text-[#752D43] uppercase">
                        {prog.durationTag}
                      </span>
                      <h3 className="text-[15.5px] font-medium text-[#3B2314] mt-1">
                        {prog.title}
                      </h3>
                      <p className="text-[12.5px] text-[#6E5343] mt-1">{prog.summary}</p>
                    </div>
                    <div className="flex justify-between pt-3 border-t border-[#E8E0D7] text-[12px]">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingProgId(prog.id);
                          setProgForm({
                            durationTag: prog.durationTag,
                            title: prog.title,
                            summary: prog.summary,
                            format: prog.format,
                            idealFor: prog.idealFor,
                            tint: prog.tint,
                          });
                        }}
                        className="font-medium text-[#3B2314] hover:text-[#752D43] cursor-pointer"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          deleteProgramme(prog.id);
                          flashNotice(`Deleted programme: ${prog.title}`);
                        }}
                        className="font-medium text-[#752D43] hover:underline cursor-pointer"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* FAQ Manager */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start pt-6 border-t border-[#D8CEC4]">
              <form
                onSubmit={handleSaveFaq}
                className="lg:col-span-5 bg-white rounded-[2rem] border border-[#D8CEC4] soft-card-shadow p-6 space-y-3.5"
              >
                <h2 className="font-serif text-[21px] text-[#3B2314]">
                  {editingFaqId ? 'Edit FAQ' : 'Add FAQ Question'}
                </h2>
                <input
                  type="text"
                  required
                  value={faqForm.question}
                  onChange={(e) =>
                    setFaqForm((p) => ({ ...p, question: e.target.value }))
                  }
                  placeholder="Question *"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF6F3] border border-[#D8CEC4] text-[13.5px]"
                />
                <textarea
                  rows={4}
                  required
                  value={faqForm.answer}
                  onChange={(e) =>
                    setFaqForm((p) => ({ ...p, answer: e.target.value }))
                  }
                  placeholder="Clear, concise answer *"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF6F3] border border-[#D8CEC4] text-[13.5px]"
                />
                <button
                  type="submit"
                  className="w-full py-2.5 rounded-full bg-[#752D43] hover:bg-[#5A1E31] text-[#FAF6F3] text-[13px] font-medium cursor-pointer"
                >
                  {editingFaqId ? 'Save FAQ' : 'Add FAQ'}
                </button>
              </form>

              <div className="lg:col-span-7 space-y-3">
                {cms.faqs.map((f: FaqItem) => (
                  <div
                    key={f.id}
                    className="bg-white rounded-[1.5rem] border border-[#D8CEC4] p-5 flex items-start justify-between gap-4"
                  >
                    <div>
                      <p className="text-[14.5px] font-medium text-[#3B2314]">
                        {f.question}
                      </p>
                      <p className="text-[12.5px] text-[#6E5343] mt-1">{f.answer}</p>
                    </div>
                    <div className="flex flex-col gap-1.5 shrink-0 text-[12px]">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingFaqId(f.id);
                          setFaqForm({ question: f.question, answer: f.answer });
                        }}
                        className="font-medium text-[#3B2314] hover:text-[#752D43] cursor-pointer"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          deleteFaq(f.id);
                          flashNotice('Removed FAQ.');
                        }}
                        className="font-medium text-[#752D43] hover:underline cursor-pointer"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ================= TAB 5: WEBSITE CONTENT & BACKUP ================= */}
        {activeTab === 'content' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-8 bg-white rounded-[2rem] border border-[#D8CEC4] soft-card-shadow p-6 sm:p-8 space-y-5">
              <h2 className="font-serif text-[24px] text-[#3B2314] pb-3 border-b border-[#E8E0D7]">
                Edit Live Website Copy &amp; Settings
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[12px] font-medium text-[#51372E] mb-1">
                    Hero Top Badge
                  </label>
                  <input
                    type="text"
                    value={cms.siteContent.heroBadge}
                    onChange={(e) =>
                      updateSiteContent({ heroBadge: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF6F3] border border-[#D8CEC4] text-[13.5px]"
                  />
                </div>
                <div>
                  <label className="block text-[12px] font-medium text-[#51372E] mb-1">
                    Studio Admin Passcode
                  </label>
                  <input
                    type="text"
                    value={cms.siteContent.adminPasscode}
                    onChange={(e) =>
                      updateSiteContent({ adminPasscode: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF6F3] border border-[#D8CEC4] text-[13.5px]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-[12px] font-medium text-[#51372E] mb-1">
                    Hero Headline Start
                  </label>
                  <input
                    type="text"
                    value={cms.siteContent.heroHeadlineStart}
                    onChange={(e) =>
                      updateSiteContent({ heroHeadlineStart: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF6F3] border border-[#D8CEC4] text-[13.5px]"
                  />
                </div>
                <div>
                  <label className="block text-[12px] font-medium text-[#51372E] mb-1">
                    Hero Pink Script Word
                  </label>
                  <input
                    type="text"
                    value={cms.siteContent.heroHeadlineAccent}
                    onChange={(e) =>
                      updateSiteContent({ heroHeadlineAccent: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF6F3] border border-[#D8CEC4] text-[13.5px]"
                  />
                </div>
                <div>
                  <label className="block text-[12px] font-medium text-[#51372E] mb-1">
                    Hero Headline End
                  </label>
                  <input
                    type="text"
                    value={cms.siteContent.heroHeadlineEnd}
                    onChange={(e) =>
                      updateSiteContent({ heroHeadlineEnd: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF6F3] border border-[#D8CEC4] text-[13.5px]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[12px] font-medium text-[#51372E] mb-1">
                  Hero Summary Paragraph
                </label>
                <textarea
                  rows={2}
                  value={cms.siteContent.heroSubtitle}
                  onChange={(e) =>
                    updateSiteContent({ heroSubtitle: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF6F3] border border-[#D8CEC4] text-[13.5px]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[12px] font-medium text-[#51372E] mb-1">
                    Contact Email
                  </label>
                  <input
                    type="text"
                    value={cms.siteContent.contactEmail}
                    onChange={(e) =>
                      updateSiteContent({ contactEmail: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF6F3] border border-[#D8CEC4] text-[13.5px]"
                  />
                </div>
                <div>
                  <label className="block text-[12px] font-medium text-[#51372E] mb-1">
                    Live Regions Text
                  </label>
                  <input
                    type="text"
                    value={cms.siteContent.contactRegions}
                    onChange={(e) =>
                      updateSiteContent({ contactRegions: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF6F3] border border-[#D8CEC4] text-[13.5px]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[12px] font-medium text-[#51372E] mb-1">
                  Footer About Text
                </label>
                <textarea
                  rows={2}
                  value={cms.siteContent.footerTagline}
                  onChange={(e) =>
                    updateSiteContent({ footerTagline: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF6F3] border border-[#D8CEC4] text-[13.5px]"
                />
              </div>
            </div>

            {/* Backup & Restore Column */}
            <div className="lg:col-span-4 bg-white rounded-[2rem] border border-[#D8CEC4] soft-card-shadow p-6 space-y-4">
              <h2 className="font-serif text-[22px] text-[#3B2314]">
                Backup &amp; Restore
              </h2>
              <p className="text-[13px] leading-relaxed text-[#6E5343]">
                Download your specialists, photos, blog essays, styles, and website copy
                as a portable JSON file, or restore a saved backup anytime.
              </p>

              <button
                type="button"
                onClick={handleExportJson}
                className="w-full py-3 px-4 rounded-full bg-[#752D43] hover:bg-[#5A1E31] text-[#FAF6F3] text-[13px] font-medium inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <Download className="w-4 h-4" />
                <span>Export Studio Backup (.json)</span>
              </button>

              <input
                ref={backupImportRef}
                type="file"
                accept=".json,application/json"
                onChange={handleImportJsonFile}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => backupImportRef.current?.click()}
                className="w-full py-3 px-4 rounded-full bg-[#FAF6F3] hover:bg-[#EAE1DA] border border-[#D8CEC4] text-[#3B2314] text-[13px] font-medium inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <Upload className="w-4 h-4" />
                <span>Import Backup (.json)</span>
              </button>

              <div className="pt-4 border-t border-[#E8E0D7]">
                <button
                  type="button"
                  onClick={() => {
                    resetToDefaults();
                    flashNotice('Restored all VANVITA content to factory defaults.');
                  }}
                  className="w-full py-2.5 px-4 rounded-full bg-[#FBF0F2] hover:bg-[#F5CBD3] text-[#752D43] text-[12.5px] font-medium inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset Site to Defaults</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </SectionEntrance>
  );
}
