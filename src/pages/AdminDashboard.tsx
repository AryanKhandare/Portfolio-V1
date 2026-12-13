import React, { useEffect, useState } from 'react';
import type { Session } from '@supabase/supabase-js';
import {
  Activity,
  Award,
  Briefcase,
  CheckCircle2,
  Code2,
  Cpu,
  ExternalLink,
  FileText,
  FolderGit2,
  Lock,
  LogOut,
  Plus,
  RefreshCw,
  Save,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  ADMIN_EMAIL_LOCK,
  isLocalAssetUrl,
  isSupabaseConfigured,
  supabase,
  uploadPortfolioAsset,
} from '../lib/supabase';
import {
  DEFAULT_ACHIEVEMENT_METRICS,
  usePortfolio,
  type AboutData,
  type AchievementAccolade,
  type AchievementMetric,
  type BuildingExperiment,
  type CodingStatsConfig,
  type ExperienceItem,
} from '../context/PortfolioContext';
import type { Project } from '../data/projectsData';

type TabKey =
  | 'about'
  | 'projects'
  | 'experience'
  | 'achievements'
  | 'coding-stats'
  | 'building';

const inputCls =
  'w-full bg-[#090a0d] border border-white/10 focus:border-white/35 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-600 outline-none transition-colors';
const labelCls = 'block text-[11px] font-mono uppercase tracking-wider text-zinc-400 mb-1.5';
const cardCls = 'bg-[#0e1014] border border-white/[0.08] rounded-2xl p-5 sm:p-6';
const btnPrimary =
  'inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white text-black font-semibold text-xs uppercase tracking-wider hover:bg-zinc-200 transition-colors cursor-pointer disabled:opacity-50';
const btnSecondary =
  'inline-flex items-center justify-center gap-2 px-3.5 py-2 rounded-xl bg-white/[0.05] border border-white/10 text-zinc-200 text-xs font-medium hover:bg-white/[0.1] transition-colors cursor-pointer disabled:opacity-50';

function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

const emptyProjectForm = (): Omit<Project, 'id'> & { id?: number; sortOrder: number } => ({
  sortOrder: 1,
  slug: '',
  title: '',
  category: '',
  subtitle: '',
  image: '',
  problem: '',
  solution: '',
  challenges: '',
  features: [],
  techStack: [],
  architecture: '',
  githubUrl: '',
  demoUrl: '',
  videoUrl: '',
  gallery: [],
  isMobileOnly: false,
  mobileImages: [],
  isLaptopMockupImage: false,
  mockupImage: '',
});

const emptyExperienceForm = (nextOrder = 1): Omit<ExperienceItem, 'id'> & { id?: number } => ({
  sortOrder: nextOrder,
  type: 'exp',
  date: '',
  title: '',
  subtitle: '',
  details: [''],
});

const emptyAchievementForm = (nextOrder = 1): Omit<AchievementAccolade, 'id'> & { id?: number } => ({
  sortOrder: nextOrder,
  code: `0${nextOrder}`,
  badge: '',
  title: '',
  subtitle: '',
  description: '',
  accentHex: '#f59e0b',
  secondaryHex: '#f4f1ea',
  ditherImage: '',
});

const emptyBuildingForm = (nextOrder = 1): Omit<BuildingExperiment, 'id'> & { id?: number } => ({
  sortOrder: nextOrder,
  title: '',
  tag: '',
  status: 'active',
  statusText: 'TRAINING MODEL',
  description: '',
  codeSnippet: '',
});

export const AdminDashboard: React.FC = () => {
  const {
    about,
    projects,
    usingFallbackProjects,
    experiences,
    usingFallbackExperiences,
    achievementMetrics,
    achievements,
    codingStatsConfig,
    currentlyBuilding,
    usingFallbackBuilding,
    isRealtimeConnected,
    refreshAll,
    saveAbout,
    saveProject,
    deleteProject,
    saveExperience,
    deleteExperience,
    saveAchievementMetrics,
    saveAchievement,
    deleteAchievement,
    saveCodingStats,
    saveBuildingItem,
    deleteBuildingItem,
    seedSectionDefaults,
    migrateAllToDatabase,
  } = usePortfolio();

  const [session, setSession] = useState<Session | null>(null);
  const [authReady, setAuthReady] = useState(!isSupabaseConfigured);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [authLoading, setAuthLoading] = useState(false);

  const [activeTab, setActiveTab] = useState<TabKey>('about');
  const [statusMsg, setStatusMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  // Local form states
  const [aboutForm, setAboutForm] = useState<AboutData>(about);
  const [projectForm, setProjectForm] = useState(emptyProjectForm);
  const [featuresText, setFeaturesText] = useState('');
  const [techStackText, setTechStackText] = useState('');
  const [expForm, setExpForm] = useState(() => emptyExperienceForm(1));
  const [expDetailsText, setExpDetailsText] = useState('');
  const [metricsForm, setMetricsForm] = useState<AchievementMetric[]>(achievementMetrics);
  const [achForm, setAchForm] = useState(() => emptyAchievementForm(1));
  const [statsForm, setStatsForm] = useState<CodingStatsConfig>(codingStatsConfig);
  const [buildForm, setBuildForm] = useState(() => emptyBuildingForm(1));

  useEffect(() => {
    setAboutForm(about);
  }, [about]);

  useEffect(() => {
    setMetricsForm(achievementMetrics);
  }, [achievementMetrics]);

  useEffect(() => {
    setStatsForm(codingStatsConfig);
  }, [codingStatsConfig]);

  useEffect(() => {
    if (!supabase) {
      setAuthReady(true);
      return;
    }
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setAuthReady(true);
    });
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
    });
    return () => subscription.unsubscribe();
  }, []);

  const notify = (type: 'ok' | 'err', text: string) => {
    setStatusMsg({ type, text });
    window.setTimeout(() => {
      setStatusMsg((curr) => (curr?.text === text ? null : curr));
    }, 4500);
  };

  const withSave = async (action: () => Promise<void>, successText: string) => {
    setBusy(true);
    try {
      await action();
      notify('ok', successText);
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'Operation failed');
    } finally {
      setBusy(false);
    }
  };

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase) return;
    setAuthError('');
    setAuthLoading(true);
    try {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) setAuthError(error.message);
    } finally {
      setAuthLoading(false);
    }
  };

  const handleSignOut = async () => {
    if (!supabase) return;
    await supabase.auth.signOut();
  };

  // Setup guide screen when .env.local isn't configured yet
  if (!isSupabaseConfigured) {
    return (
      <div className="min-h-screen bg-[#070709] text-white flex items-center justify-center p-6 font-sans">
        <div className="max-w-xl w-full bg-[#0d0e11] border border-white/10 rounded-3xl p-8">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-400/25 text-amber-300 font-mono text-[11px] uppercase tracking-wider mb-5">
            <Lock size={13} />
            Supabase Connection Needed
          </div>
          <h1 className="text-2xl font-bold font-heading">Connect Your Supabase Backend</h1>
          <p className="text-sm text-zinc-400 mt-2 leading-relaxed">
            Your private Admin CMS is ready. Complete these 3 steps to enable authentication, database sync, and file uploads:
          </p>
          <ol className="mt-5 space-y-3 text-sm text-zinc-300 list-decimal list-inside">
            <li>
              Create a free Supabase project, open <strong>SQL Editor</strong>, and run <code className="text-amber-300">supabase_setup.sql</code> from your project root.
            </li>
            <li>
              In Supabase <strong>Authentication → Providers</strong>, create your single admin user and turn off public signups.
            </li>
            <li>
              Create <code className="text-amber-300">.env.local</code> in your project root using <code className="text-amber-300">.env.example</code> with <code className="text-zinc-100">VITE_SUPABASE_URL</code>, <code className="text-zinc-100">VITE_SUPABASE_ANON_KEY</code>, and <code className="text-zinc-100">VITE_ADMIN_EMAIL</code>, then restart Vite.
            </li>
          </ol>
          <div className="mt-7 flex items-center justify-between pt-5 border-t border-white/10">
            <a href="/" className={btnSecondary}>
              <ExternalLink size={14} />
              Back to Portfolio
            </a>
          </div>
        </div>
      </div>
    );
  }

  if (!authReady) {
    return (
      <div className="min-h-screen bg-[#070709] text-zinc-400 flex items-center justify-center font-mono text-xs uppercase tracking-widest">
        Verifying session...
      </div>
    );
  }

  // Admin Login Gate
  if (!session) {
    return (
      <div className="min-h-screen bg-[#070709] text-white flex items-center justify-center p-6 font-sans">
        <form
          onSubmit={handleSignIn}
          className="max-w-md w-full bg-[#0d0e11] border border-white/10 rounded-3xl p-8 shadow-2xl"
        >
          <div className="flex items-center justify-between mb-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/[0.04] border border-white/10 text-zinc-300 font-mono text-[11px] uppercase tracking-wider">
              <Lock size={12} />
              Private Admin
            </div>
            <a href="/" className="text-xs font-mono text-zinc-500 hover:text-white transition-colors">
              Portfolio ↗
            </a>
          </div>

          <h1 className="text-2xl font-bold font-heading tracking-tight">Portfolio Control Room</h1>
          <p className="text-xs text-zinc-400 mt-1.5 mb-6">
            Sign in with your Supabase admin credentials to manage live sections in real time.
          </p>

          {authError && (
            <div className="mb-4 p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-xs text-rose-300">
              {authError}
            </div>
          )}

          <div className="space-y-4">
            <div>
              <label className={labelCls}>Admin Email</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@domain.com"
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>Password</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                className={inputCls}
              />
            </div>
            <button type="submit" disabled={authLoading} className={`${btnPrimary} w-full py-3 mt-2`}>
              {authLoading ? 'Authenticating...' : 'Sign In to Admin'}
            </button>
          </div>
        </form>
      </div>
    );
  }

  const currentEmail = session.user.email?.toLowerCase() || '';
  if (ADMIN_EMAIL_LOCK && currentEmail !== ADMIN_EMAIL_LOCK) {
    return (
      <div className="min-h-screen bg-[#070709] text-white flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-[#0d0e11] border border-rose-500/30 rounded-3xl p-8 text-center">
          <h2 className="text-xl font-bold font-heading text-rose-300">Unauthorized Account</h2>
          <p className="text-sm text-zinc-400 mt-2">
            Signed in as <span className="text-white">{currentEmail}</span>, which does not match{' '}
            <code className="text-zinc-200">VITE_ADMIN_EMAIL</code>.
          </p>
          <button type="button" onClick={handleSignOut} className={`${btnSecondary} mt-6`}>
            <LogOut size={14} />
            Sign Out
          </button>
        </div>
      </div>
    );
  }

  const navItems: { key: TabKey; label: string; icon: React.ReactNode; badge?: string }[] = [
    { key: 'about', label: 'About & CV', icon: <FileText size={16} /> },
    {
      key: 'projects',
      label: 'Projects',
      icon: <FolderGit2 size={16} />,
      badge: String(projects.length),
    },
    {
      key: 'experience',
      label: 'Experience',
      icon: <Briefcase size={16} />,
      badge: String(experiences.length),
    },
    {
      key: 'achievements',
      label: 'Achievements',
      icon: <Award size={16} />,
      badge: String(achievements.length),
    },
    { key: 'coding-stats', label: 'Coding Stats', icon: <Code2 size={16} /> },
    {
      key: 'building',
      label: 'Currently Building',
      icon: <Cpu size={16} />,
      badge: String(currentlyBuilding.length),
    },
  ];

  const loadProjectForEdit = (p: Project, idx: number) => {
    setProjectForm({ ...p, sortOrder: idx + 1 });
    setFeaturesText(p.features.join('\n'));
    setTechStackText(p.techStack.join(', '));
  };

  const loadExpForEdit = (item: ExperienceItem) => {
    setExpForm(item);
    setExpDetailsText(item.details.join('\n'));
  };

  const handleFileUpload = async (
    file: File | undefined,
    folder: 'cv' | 'projects' | 'certifications' | 'achievements',
    onUrl: (url: string) => void
  ) => {
    if (!file) return;
    await withSave(async () => {
      const url = await uploadPortfolioAsset(file, folder);
      onUrl(url);
    }, `Uploaded ${file.name}`);
  };

  const hasLocalAssetsRemaining =
    usingFallbackProjects ||
    usingFallbackExperiences ||
    usingFallbackBuilding ||
    isLocalAssetUrl(about.cvUrl) ||
    isLocalAssetUrl(codingStatsConfig.certification.imageUrl) ||
    projects.some(
      (p) =>
        isLocalAssetUrl(p.image) ||
        isLocalAssetUrl(p.mockupImage) ||
        isLocalAssetUrl(p.videoUrl) ||
        p.gallery.some(isLocalAssetUrl) ||
        (p.mobileImages ?? []).some(isLocalAssetUrl)
    );

  const handleMigrateAll = async () => {
    setBusy(true);
    try {
      const result = await migrateAllToDatabase();
      if (result.migratedSections.length === 0 && result.uploadedAssets === 0) {
        notify('ok', 'All portfolio assets & records are already synced in Supabase.');
      } else {
        notify(
          'ok',
          `Migrated ${result.migratedSections.join(', ')} (${result.uploadedAssets} assets uploaded to Storage).`
        );
      }
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'Migration failed.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#070709] text-white font-sans">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 bg-[#070709]/85 backdrop-blur-xl border-b border-white/[0.08] px-6 py-3.5">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-white text-black font-bold font-mono text-xs flex items-center justify-center">
              AK
            </div>
            <div>
              <h1 className="text-sm font-bold font-heading tracking-wide">PORTFOLIO // ADMIN CMS</h1>
              <div className="flex items-center gap-2 text-[10px] font-mono text-zinc-400">
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    isRealtimeConnected ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'
                  }`}
                />
                <span>{isRealtimeConnected ? 'REALTIME_SYNC // LIVE' : 'CONNECTING_REALTIME'}</span>
                <span className="text-zinc-600">•</span>
                <span>{session.user.email}</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button type="button" onClick={() => void refreshAll()} className={btnSecondary}>
              <RefreshCw size={13} />
              Sync
            </button>
            <a href="/" target="_blank" rel="noreferrer" className={btnSecondary}>
              <ExternalLink size={13} />
              Live Site
            </a>
            <button type="button" onClick={handleSignOut} className={btnSecondary}>
              <LogOut size={13} />
              Sign Out
            </button>
          </div>
        </div>
      </header>

      {/* Toast Notification */}
      {statusMsg && (
        <div className="fixed bottom-6 right-6 z-50">
          <div
            className={`px-4 py-3 rounded-2xl border backdrop-blur-xl shadow-2xl flex items-center gap-2.5 text-xs font-mono ${
              statusMsg.type === 'ok'
                ? 'bg-emerald-500/15 border-emerald-400/30 text-emerald-200'
                : 'bg-rose-500/15 border-rose-400/30 text-rose-200'
            }`}
          >
            <CheckCircle2 size={15} />
            <span>{statusMsg.text}</span>
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-6 py-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Sidebar */}
        <aside className="lg:col-span-3 space-y-2">
          {navItems.map((item) => {
            const active = activeTab === item.key;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => setActiveTab(item.key)}
                className={`w-full flex items-center justify-between px-4 py-3 rounded-2xl text-sm font-medium transition-all cursor-pointer border ${
                  active
                    ? 'bg-white/[0.08] border-white/20 text-white'
                    : 'bg-transparent border-transparent text-zinc-400 hover:text-white hover:bg-white/[0.03]'
                }`}
              >
                <span className="flex items-center gap-3">
                  {item.icon}
                  {item.label}
                </span>
                {item.badge !== undefined && (
                  <span className="font-mono text-[11px] px-2 py-0.5 rounded-md bg-white/[0.06] text-zinc-300">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </aside>

        {/* Active Panel */}
        <main className="lg:col-span-9 space-y-6">
          {hasLocalAssetsRemaining && (
            <div className="p-5 rounded-3xl bg-purple-accent/10 border border-purple-accent/25 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <p className="text-xs font-mono uppercase tracking-widest text-purple-accent mb-1">
                  Database Migration Ready
                </p>
                <p className="text-sm text-zinc-200">
                  Upload local project images, galleries, mockups, badge, and resume PDF to Supabase Storage and sync all starter sections into Postgres.
                </p>
              </div>
              <button
                type="button"
                disabled={busy}
                onClick={() => void handleMigrateAll()}
                className={`${btnPrimary} shrink-0`}
              >
                <Upload size={14} />
                {busy ? 'Migrating...' : 'Migrate All to Supabase'}
              </button>
            </div>
          )}

          {/* 1. ABOUT & CV */}
          {activeTab === 'about' && (
            <div className={cardCls}>
              <h2 className="text-lg font-bold font-heading mb-1">About Section & CV</h2>
              <p className="text-xs text-zinc-400 mb-6">
                Upload a new PDF resume or edit your bio paragraphs. Updates sync live to the About section.
              </p>

              <div className="space-y-5">
                <div>
                  <label className={labelCls}>CV / Resume URL or Upload PDF</label>
                  <div className="flex flex-col sm:flex-row gap-3">
                    <input
                      type="text"
                      value={aboutForm.cvUrl}
                      onChange={(e) => setAboutForm({ ...aboutForm, cvUrl: e.target.value })}
                      className={inputCls}
                      placeholder="/resume/Aryan_Resume.pdf"
                    />
                    <label className={`${btnSecondary} shrink-0`}>
                      <Upload size={14} />
                      Upload PDF
                      <input
                        type="file"
                        accept="application/pdf"
                        className="hidden"
                        onChange={(e) =>
                          void handleFileUpload(e.target.files?.[0], 'cv', (url) =>
                            setAboutForm((prev) => ({ ...prev, cvUrl: url }))
                          )
                        }
                      />
                    </label>
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <label className={labelCls}>Bio Paragraphs</label>
                    <button
                      type="button"
                      onClick={() =>
                        setAboutForm((p) => ({ ...p, bioParagraphs: [...p.bioParagraphs, ''] }))
                      }
                      className={btnSecondary}
                    >
                      <Plus size={13} />
                      Add Paragraph
                    </button>
                  </div>
                  {aboutForm.bioParagraphs.map((para, idx) => (
                    <div key={idx} className="flex gap-2">
                      <textarea
                        rows={2}
                        value={para}
                        onChange={(e) => {
                          const next = [...aboutForm.bioParagraphs];
                          next[idx] = e.target.value;
                          setAboutForm({ ...aboutForm, bioParagraphs: next });
                        }}
                        className={inputCls}
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setAboutForm((p) => ({
                            ...p,
                            bioParagraphs: p.bioParagraphs.filter((_, i) => i !== idx),
                          }))
                        }
                        className="px-3 rounded-xl bg-white/[0.04] border border-white/10 text-zinc-400 hover:text-rose-400 cursor-pointer"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  ))}
                </div>

                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void withSave(() => saveAbout(aboutForm), 'Saved About & CV')}
                  className={btnPrimary}
                >
                  <Save size={14} />
                  Save About & CV
                </button>
              </div>
            </div>
          )}

          {/* 2. PROJECTS */}
          {activeTab === 'projects' && (
            <div className="space-y-6">
              <div className={cardCls}>
                <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
                  <div>
                    <h2 className="text-lg font-bold font-heading">Projects Manager</h2>
                    <p className="text-xs text-zinc-400">
                      Add or update projects, problem/solution matrices, tech stack, system architecture, and exhibition screenshots.
                    </p>
                  </div>
                  <div className="flex gap-2">
                    {usingFallbackProjects && (
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() =>
                          void withSave(
                            () => seedSectionDefaults('projects'),
                            'Imported starter projects to Supabase'
                          )
                        }
                        className={btnSecondary}
                      >
                        Import Current Projects
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        setProjectForm({ ...emptyProjectForm(), sortOrder: projects.length + 1 });
                        setFeaturesText('');
                        setTechStackText('');
                      }}
                      className={btnSecondary}
                    >
                      <Plus size={14} />
                      New Project
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-6">
                  {projects.map((p, idx) => (
                    <div
                      key={`${p.id}-${p.slug}`}
                      className="flex items-center justify-between gap-3 p-3.5 rounded-2xl bg-[#090a0d] border border-white/[0.08]"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-white truncate">{p.title}</p>
                        <p className="text-[11px] font-mono text-zinc-500 truncate">{p.category}</p>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => loadProjectForEdit(p, idx)}
                          className={btnSecondary}
                        >
                          Edit
                        </button>
                        {!usingFallbackProjects && (
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() =>
                              void withSave(() => deleteProject(p.id), `Deleted ${p.title}`)
                            }
                            className="p-2 rounded-xl bg-white/[0.04] border border-white/10 text-zinc-400 hover:text-rose-400 cursor-pointer"
                          >
                            <Trash2 size={14} />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Project Editor Form */}
                <div className="border-t border-white/10 pt-6 space-y-4">
                  <h3 className="text-sm font-mono uppercase tracking-wider text-zinc-300">
                    {projectForm.id && !usingFallbackProjects ? `Editing: ${projectForm.title}` : 'Add New Project'}
                  </h3>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className={labelCls}>Project Name</label>
                      <input
                        type="text"
                        value={projectForm.title}
                        onChange={(e) => {
                          const title = e.target.value;
                          setProjectForm((prev) => ({
                            ...prev,
                            title,
                            slug: prev.slug || slugify(title),
                          }));
                        }}
                        className={inputCls}
                        placeholder="MindVerse"
                      />
                    </div>
                    <div>
                      <label className={labelCls}>URL Slug</label>
                      <input
                        type="text"
                        value={projectForm.slug}
                        onChange={(e) => setProjectForm({ ...projectForm, slug: slugify(e.target.value) })}
                        className={inputCls}
                        placeholder="mindverse"
                      />
                    </div>
                    <div>
                      <label className={labelCls}>Category</label>
                      <input
                        type="text"
                        value={projectForm.category}
                        onChange={(e) => setProjectForm({ ...projectForm, category: e.target.value })}
                        className={inputCls}
                        placeholder="AI & Systems"
                      />
                    </div>
                    <div>
                      <label className={labelCls}>Subtitle</label>
                      <input
                        type="text"
                        value={projectForm.subtitle}
                        onChange={(e) => setProjectForm({ ...projectForm, subtitle: e.target.value })}
                        className={inputCls}
                        placeholder="Cognitive Neural Hub & AI Assistant"
                      />
                    </div>
                  </div>

                  <div>
                    <label className={labelCls}>Cover Preview Image (Upload or URL)</label>
                    <div className="flex flex-col sm:flex-row gap-3">
                      <input
                        type="text"
                        value={projectForm.image}
                        onChange={(e) => setProjectForm({ ...projectForm, image: e.target.value })}
                        className={inputCls}
                        placeholder="https://..."
                      />
                      <label className={`${btnSecondary} shrink-0`}>
                        <Upload size={14} />
                        Upload Cover
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) =>
                            void handleFileUpload(e.target.files?.[0], 'projects', (url) =>
                              setProjectForm((prev) => ({ ...prev, image: url }))
                            )
                          }
                        />
                      </label>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className={labelCls}>Problem Statement</label>
                      <textarea
                        rows={3}
                        value={projectForm.problem}
                        onChange={(e) => setProjectForm({ ...projectForm, problem: e.target.value })}
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <label className={labelCls}>Solution</label>
                      <textarea
                        rows={3}
                        value={projectForm.solution}
                        onChange={(e) => setProjectForm({ ...projectForm, solution: e.target.value })}
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <label className={labelCls}>System Architecture</label>
                      <textarea
                        rows={3}
                        value={projectForm.architecture}
                        onChange={(e) => setProjectForm({ ...projectForm, architecture: e.target.value })}
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <label className={labelCls}>Engineering Challenges</label>
                      <textarea
                        rows={3}
                        value={projectForm.challenges}
                        onChange={(e) => setProjectForm({ ...projectForm, challenges: e.target.value })}
                        className={inputCls}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className={labelCls}>Tech Stack (comma separated)</label>
                      <input
                        type="text"
                        value={techStackText}
                        onChange={(e) => setTechStackText(e.target.value)}
                        className={inputCls}
                        placeholder="React, FastAPI, PyTorch, PostgreSQL"
                      />
                    </div>
                    <div>
                      <label className={labelCls}>Key Features (one per line)</label>
                      <textarea
                        rows={3}
                        value={featuresText}
                        onChange={(e) => setFeaturesText(e.target.value)}
                        className={inputCls}
                        placeholder={'Real-time semantic search\nLow-latency WebGL renderer'}
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label className={labelCls}>Interface Exhibition Screenshots</label>
                      <label className={btnSecondary}>
                        <Upload size={13} />
                        Add Screenshots
                        <input
                          type="file"
                          accept="image/*"
                          multiple
                          className="hidden"
                          onChange={(e) => {
                            const files = Array.from(e.target.files || []);
                            if (files.length === 0) return;
                            void withSave(async () => {
                              const urls = await Promise.all(
                                files.map((f) => uploadPortfolioAsset(f, 'projects'))
                              );
                              setProjectForm((prev) => ({
                                ...prev,
                                gallery: [...prev.gallery, ...urls],
                              }));
                            }, `Uploaded ${files.length} screenshot(s)`);
                          }}
                        />
                      </label>
                    </div>
                    <textarea
                      rows={2}
                      value={projectForm.gallery.join('\n')}
                      onChange={(e) =>
                        setProjectForm({
                          ...projectForm,
                          gallery: e.target.value
                            .split('\n')
                            .map((s) => s.trim())
                            .filter(Boolean),
                        })
                      }
                      className={inputCls}
                      placeholder="One screenshot URL per line (or use Add Screenshots above)"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className={labelCls}>GitHub URL</label>
                      <input
                        type="text"
                        value={projectForm.githubUrl}
                        onChange={(e) => setProjectForm({ ...projectForm, githubUrl: e.target.value })}
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <label className={labelCls}>Live Demo URL</label>
                      <input
                        type="text"
                        value={projectForm.demoUrl}
                        onChange={(e) => setProjectForm({ ...projectForm, demoUrl: e.target.value })}
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <label className={labelCls}>Video URL or Upload (optional)</label>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={projectForm.videoUrl || ''}
                          onChange={(e) => setProjectForm({ ...projectForm, videoUrl: e.target.value })}
                          className={inputCls}
                        />
                        <label className={`${btnSecondary} shrink-0`}>
                          <Upload size={13} />
                          Upload
                          <input
                            type="file"
                            accept="video/*"
                            className="hidden"
                            onChange={(e) =>
                              void handleFileUpload(e.target.files?.[0], 'projects', (url) =>
                                setProjectForm((prev) => ({ ...prev, videoUrl: url }))
                              )
                            }
                          />
                        </label>
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className={labelCls}>Laptop / Showcase Mockup Image (optional)</label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={projectForm.mockupImage || ''}
                        onChange={(e) => setProjectForm({ ...projectForm, mockupImage: e.target.value })}
                        className={inputCls}
                        placeholder="https://... or upload animated WebP/PNG mockup"
                      />
                      <label className={`${btnSecondary} shrink-0`}>
                        <Upload size={13} />
                        Upload Mockup
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) =>
                            void handleFileUpload(e.target.files?.[0], 'projects', (url) =>
                              setProjectForm((prev) => ({
                                ...prev,
                                mockupImage: url,
                                isLaptopMockupImage: true,
                              }))
                            )
                          }
                        />
                      </label>
                    </div>
                  </div>

                  <button
                    type="button"
                    disabled={busy}
                    onClick={() =>
                      void withSave(async () => {
                        if (!projectForm.title.trim()) throw new Error('Project title is required.');
                        await saveProject({
                          ...projectForm,
                          slug: projectForm.slug || slugify(projectForm.title),
                          features: featuresText
                            .split('\n')
                            .map((s) => s.trim())
                            .filter(Boolean),
                          techStack: techStackText
                            .split(',')
                            .map((s) => s.trim())
                            .filter(Boolean),
                        });
                        setProjectForm({ ...emptyProjectForm(), sortOrder: projects.length + 2 });
                        setFeaturesText('');
                        setTechStackText('');
                      }, 'Saved Project')
                    }
                    className={btnPrimary}
                  >
                    <Save size={14} />
                    Save Project
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* 3. EXPERIENCE */}
          {activeTab === 'experience' && (
            <div className={cardCls}>
              <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
                <div>
                  <h2 className="text-lg font-bold font-heading">Experience Timeline</h2>
                  <p className="text-xs text-zinc-400">
                    Manage education, engineering experience, and milestone entries.
                  </p>
                </div>
                <div className="flex gap-2">
                  {usingFallbackExperiences && (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() =>
                        void withSave(
                          () => seedSectionDefaults('experiences'),
                          'Imported timeline items to Supabase'
                        )
                      }
                      className={btnSecondary}
                    >
                      Import Current Timeline
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setExpForm(emptyExperienceForm(experiences.length + 1));
                      setExpDetailsText('');
                    }}
                    className={btnSecondary}
                  >
                    <Plus size={14} />
                    New Entry
                  </button>
                </div>
              </div>

              <div className="space-y-2.5 mb-6">
                {experiences.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between gap-3 p-3.5 rounded-2xl bg-[#090a0d] border border-white/[0.08]"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-white truncate">{item.title}</p>
                      <p className="text-[11px] font-mono text-zinc-500">
                        {item.date} • {item.type.toUpperCase()}
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button type="button" onClick={() => loadExpForEdit(item)} className={btnSecondary}>
                        Edit
                      </button>
                      {!usingFallbackExperiences && (
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() =>
                            void withSave(() => deleteExperience(item.id), 'Deleted experience entry')
                          }
                          className="p-2 rounded-xl bg-white/[0.04] border border-white/10 text-zinc-400 hover:text-rose-400 cursor-pointer"
                        >
                          <Trash2 size={14} />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              <div className="border-t border-white/10 pt-5 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className={labelCls}>Category Type</label>
                    <select
                      value={expForm.type}
                      onChange={(e) =>
                        setExpForm({
                          ...expForm,
                          type: e.target.value as ExperienceItem['type'],
                        })
                      }
                      className={inputCls}
                    >
                      <option value="exp">Experience / Work</option>
                      <option value="edu">Education</option>
                      <option value="ach">Certification / Milestone</option>
                    </select>
                  </div>
                  <div>
                    <label className={labelCls}>Date Label</label>
                    <input
                      type="text"
                      value={expForm.date}
                      onChange={(e) => setExpForm({ ...expForm, date: e.target.value })}
                      className={inputCls}
                      placeholder="2025 - PRESENT"
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Sort Order</label>
                    <input
                      type="number"
                      value={expForm.sortOrder}
                      onChange={(e) =>
                        setExpForm({ ...expForm, sortOrder: Number(e.target.value) || 1 })
                      }
                      className={inputCls}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className={labelCls}>Title</label>
                    <input
                      type="text"
                      value={expForm.title}
                      onChange={(e) => setExpForm({ ...expForm, title: e.target.value })}
                      className={inputCls}
                      placeholder="AI Engineering Intern"
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Subtitle / Organization</label>
                    <input
                      type="text"
                      value={expForm.subtitle}
                      onChange={(e) => setExpForm({ ...expForm, subtitle: e.target.value })}
                      className={inputCls}
                      placeholder="Company or Division"
                    />
                  </div>
                </div>

                <div>
                  <label className={labelCls}>Bullet Points (one per line)</label>
                  <textarea
                    rows={3}
                    value={expDetailsText}
                    onChange={(e) => setExpDetailsText(e.target.value)}
                    className={inputCls}
                  />
                </div>

                <button
                  type="button"
                  disabled={busy}
                  onClick={() =>
                    void withSave(async () => {
                      if (!expForm.title.trim()) throw new Error('Title is required.');
                      await saveExperience({
                        ...expForm,
                        details: expDetailsText
                          .split('\n')
                          .map((s) => s.trim())
                          .filter(Boolean),
                      });
                      setExpForm(emptyExperienceForm(experiences.length + 2));
                      setExpDetailsText('');
                    }, 'Saved Experience Entry')
                  }
                  className={btnPrimary}
                >
                  <Save size={14} />
                  Save Experience
                </button>
              </div>
            </div>
          )}

          {/* 4. ACHIEVEMENTS */}
          {activeTab === 'achievements' && (
            <div className="space-y-6">
              {/* Metrics Editor */}
              <div className={cardCls}>
                <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
                  <div>
                    <h2 className="text-lg font-bold font-heading">Achievement Metric Counters</h2>
                    <p className="text-xs text-zinc-400">
                      Currently initialized to zero so you can populate real numbers.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setMetricsForm(DEFAULT_ACHIEVEMENT_METRICS)}
                    className={btnSecondary}
                  >
                    Reset to Zero
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-5">
                  {metricsForm.map((m, idx) => (
                    <div key={m.id} className="p-4 rounded-2xl bg-[#090a0d] border border-white/[0.08] space-y-3">
                      <div className="flex items-center justify-between text-xs font-mono text-zinc-400">
                        <span>{m.id}</span>
                        <span>{m.accentHex}</span>
                      </div>
                      <div className="grid grid-cols-3 gap-2">
                        <div className="col-span-2">
                          <label className={labelCls}>Value</label>
                          <input
                            type="number"
                            value={m.value}
                            onChange={(e) => {
                              const next = [...metricsForm];
                              next[idx] = { ...m, value: Number(e.target.value) || 0 };
                              setMetricsForm(next);
                            }}
                            className={inputCls}
                          />
                        </div>
                        <div>
                          <label className={labelCls}>Suffix</label>
                          <input
                            type="text"
                            value={m.suffix}
                            onChange={(e) => {
                              const next = [...metricsForm];
                              next[idx] = { ...m, suffix: e.target.value };
                              setMetricsForm(next);
                            }}
                            className={inputCls}
                          />
                        </div>
                      </div>
                      <div>
                        <label className={labelCls}>Label</label>
                        <input
                          type="text"
                          value={m.label}
                          onChange={(e) => {
                            const next = [...metricsForm];
                            next[idx] = { ...m, label: e.target.value };
                            setMetricsForm(next);
                          }}
                          className={inputCls}
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className={labelCls}>Telemetry</label>
                          <input
                            type="text"
                            value={m.telemetry}
                            onChange={(e) => {
                              const next = [...metricsForm];
                              next[idx] = { ...m, telemetry: e.target.value };
                              setMetricsForm(next);
                            }}
                            className={inputCls}
                          />
                        </div>
                        <div>
                          <label className={labelCls}>Bar Width</label>
                          <input
                            type="text"
                            value={m.barWidth}
                            onChange={(e) => {
                              const next = [...metricsForm];
                              next[idx] = { ...m, barWidth: e.target.value };
                              setMetricsForm(next);
                            }}
                            className={inputCls}
                            placeholder="85%"
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                <button
                  type="button"
                  disabled={busy}
                  onClick={() =>
                    void withSave(
                      () => saveAchievementMetrics(metricsForm),
                      'Saved Achievement Metrics'
                    )
                  }
                  className={btnPrimary}
                >
                  <Save size={14} />
                  Save Metric Counters
                </button>
              </div>

              {/* Accolade Cards Manager */}
              <div className={cardCls}>
                <div className="flex items-center justify-between mb-5">
                  <div>
                    <h2 className="text-lg font-bold font-heading">Accolade Cards & DitherVeil</h2>
                    <p className="text-xs text-zinc-400">
                      Add verified hackathon wins, research awards, and competitive rankings.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setAchForm(emptyAchievementForm(achievements.length + 1))}
                    className={btnSecondary}
                  >
                    <Plus size={14} />
                    New Accolade
                  </button>
                </div>

                {achievements.length > 0 && (
                  <div className="space-y-2.5 mb-6">
                    {achievements.map((a) => (
                      <div
                        key={a.id}
                        className="flex items-center justify-between gap-3 p-3.5 rounded-2xl bg-[#090a0d] border border-white/[0.08]"
                      >
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-white truncate">
                            #{a.code} — {a.title}
                          </p>
                          <p className="text-[11px] font-mono text-zinc-500">{a.badge}</p>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <button type="button" onClick={() => setAchForm(a)} className={btnSecondary}>
                            Edit
                          </button>
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() =>
                              void withSave(() => deleteAchievement(a.id), 'Deleted Accolade')
                            }
                            className="p-2 rounded-xl bg-white/[0.04] border border-white/10 text-zinc-400 hover:text-rose-400 cursor-pointer"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                <div className="border-t border-white/10 pt-5 space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className={labelCls}>Code</label>
                      <input
                        type="text"
                        value={achForm.code}
                        onChange={(e) => setAchForm({ ...achForm, code: e.target.value })}
                        className={inputCls}
                        placeholder="01"
                      />
                    </div>
                    <div>
                      <label className={labelCls}>Badge Label</label>
                      <input
                        type="text"
                        value={achForm.badge}
                        onChange={(e) => setAchForm({ ...achForm, badge: e.target.value })}
                        className={inputCls}
                        placeholder="1ST PLACE // NATIONAL"
                      />
                    </div>
                    <div>
                      <label className={labelCls}>Accent Hex</label>
                      <input
                        type="text"
                        value={achForm.accentHex}
                        onChange={(e) => setAchForm({ ...achForm, accentHex: e.target.value })}
                        className={inputCls}
                        placeholder="#f59e0b"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className={labelCls}>Title</label>
                      <input
                        type="text"
                        value={achForm.title}
                        onChange={(e) => setAchForm({ ...achForm, title: e.target.value })}
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <label className={labelCls}>Subtitle</label>
                      <input
                        type="text"
                        value={achForm.subtitle}
                        onChange={(e) => setAchForm({ ...achForm, subtitle: e.target.value })}
                        className={inputCls}
                      />
                    </div>
                  </div>
                  <div>
                    <label className={labelCls}>Description</label>
                    <textarea
                      rows={2}
                      value={achForm.description}
                      onChange={(e) => setAchForm({ ...achForm, description: e.target.value })}
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>DitherVeil Image (Optional Upload or URL)</label>
                    <div className="flex flex-col sm:flex-row gap-3">
                      <input
                        type="text"
                        value={achForm.ditherImage || ''}
                        onChange={(e) => setAchForm({ ...achForm, ditherImage: e.target.value })}
                        className={inputCls}
                        placeholder="Default stage artwork if blank"
                      />
                      <label className={`${btnSecondary} shrink-0`}>
                        <Upload size={14} />
                        Upload Image
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) =>
                            void handleFileUpload(e.target.files?.[0], 'achievements', (url) =>
                              setAchForm((prev) => ({ ...prev, ditherImage: url }))
                            )
                          }
                        />
                      </label>
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() =>
                      void withSave(async () => {
                        if (!achForm.title.trim()) throw new Error('Title is required.');
                        await saveAchievement(achForm);
                        setAchForm(emptyAchievementForm(achievements.length + 2));
                      }, 'Saved Accolade')
                    }
                    className={btnPrimary}
                  >
                    <Save size={14} />
                    Save Accolade
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* 5. CODING STATS */}
          {activeTab === 'coding-stats' && (
            <div className={cardCls}>
              <h2 className="text-lg font-bold font-heading mb-1">Coding Stats & Telemetry</h2>
              <p className="text-xs text-zinc-400 mb-6">
                Control GitHub username, LeetCode breakdown, Knowledge Vault certification, and Neural Core specs.
              </p>

              <div className="space-y-6">
                <div>
                  <label className={labelCls}>GitHub Username (Live API + Calendar)</label>
                  <input
                    type="text"
                    value={statsForm.githubUsername}
                    onChange={(e) => setStatsForm({ ...statsForm, githubUsername: e.target.value })}
                    className={inputCls}
                  />
                </div>

                <div className="border-t border-white/10 pt-5">
                  <h3 className="text-xs font-mono uppercase tracking-wider text-zinc-300 mb-3 flex items-center gap-2">
                    <Activity size={13} />
                    LeetCode Engine
                  </h3>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <div>
                      <label className={labelCls}>Total Solved</label>
                      <input
                        type="number"
                        value={statsForm.leetcode.totalSolved}
                        onChange={(e) =>
                          setStatsForm({
                            ...statsForm,
                            leetcode: { ...statsForm.leetcode, totalSolved: Number(e.target.value) || 0 },
                          })
                        }
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <label className={labelCls}>Goal</label>
                      <input
                        type="number"
                        value={statsForm.leetcode.totalGoal}
                        onChange={(e) =>
                          setStatsForm({
                            ...statsForm,
                            leetcode: { ...statsForm.leetcode, totalGoal: Number(e.target.value) || 1 },
                          })
                        }
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <label className={labelCls}>Global Rank</label>
                      <input
                        type="text"
                        value={statsForm.leetcode.globalRank}
                        onChange={(e) =>
                          setStatsForm({
                            ...statsForm,
                            leetcode: { ...statsForm.leetcode, globalRank: e.target.value },
                          })
                        }
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <label className={labelCls}>Contest Rating</label>
                      <input
                        type="text"
                        value={statsForm.leetcode.rating}
                        onChange={(e) =>
                          setStatsForm({
                            ...statsForm,
                            leetcode: { ...statsForm.leetcode, rating: e.target.value },
                          })
                        }
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <label className={labelCls}>Easy (Solved / Total)</label>
                      <div className="flex gap-1.5">
                        <input
                          type="number"
                          value={statsForm.leetcode.easySolved}
                          onChange={(e) =>
                            setStatsForm({
                              ...statsForm,
                              leetcode: { ...statsForm.leetcode, easySolved: Number(e.target.value) || 0 },
                            })
                          }
                          className={inputCls}
                        />
                        <input
                          type="number"
                          value={statsForm.leetcode.easyTotal}
                          onChange={(e) =>
                            setStatsForm({
                              ...statsForm,
                              leetcode: { ...statsForm.leetcode, easyTotal: Number(e.target.value) || 1 },
                            })
                          }
                          className={inputCls}
                        />
                      </div>
                    </div>
                    <div>
                      <label className={labelCls}>Medium (Solved / Total)</label>
                      <div className="flex gap-1.5">
                        <input
                          type="number"
                          value={statsForm.leetcode.mediumSolved}
                          onChange={(e) =>
                            setStatsForm({
                              ...statsForm,
                              leetcode: { ...statsForm.leetcode, mediumSolved: Number(e.target.value) || 0 },
                            })
                          }
                          className={inputCls}
                        />
                        <input
                          type="number"
                          value={statsForm.leetcode.mediumTotal}
                          onChange={(e) =>
                            setStatsForm({
                              ...statsForm,
                              leetcode: { ...statsForm.leetcode, mediumTotal: Number(e.target.value) || 1 },
                            })
                          }
                          className={inputCls}
                        />
                      </div>
                    </div>
                    <div>
                      <label className={labelCls}>Hard (Solved / Total)</label>
                      <div className="flex gap-1.5">
                        <input
                          type="number"
                          value={statsForm.leetcode.hardSolved}
                          onChange={(e) =>
                            setStatsForm({
                              ...statsForm,
                              leetcode: { ...statsForm.leetcode, hardSolved: Number(e.target.value) || 0 },
                            })
                          }
                          className={inputCls}
                        />
                        <input
                          type="number"
                          value={statsForm.leetcode.hardTotal}
                          onChange={(e) =>
                            setStatsForm({
                              ...statsForm,
                              leetcode: { ...statsForm.leetcode, hardTotal: Number(e.target.value) || 1 },
                            })
                          }
                          className={inputCls}
                        />
                      </div>
                    </div>
                    <div>
                      <label className={labelCls}>Streak</label>
                      <input
                        type="text"
                        value={statsForm.leetcode.streak}
                        onChange={(e) =>
                          setStatsForm({
                            ...statsForm,
                            leetcode: { ...statsForm.leetcode, streak: e.target.value },
                          })
                        }
                        className={inputCls}
                      />
                    </div>
                  </div>
                </div>

                <div className="border-t border-white/10 pt-5">
                  <h3 className="text-xs font-mono uppercase tracking-wider text-zinc-300 mb-3">
                    Verified Knowledge Vault (Certification)
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className={labelCls}>Certification Name</label>
                      <input
                        type="text"
                        value={statsForm.certification.name}
                        onChange={(e) =>
                          setStatsForm({
                            ...statsForm,
                            certification: { ...statsForm.certification, name: e.target.value },
                          })
                        }
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <label className={labelCls}>Subtitle / Description</label>
                      <input
                        type="text"
                        value={statsForm.certification.description}
                        onChange={(e) =>
                          setStatsForm({
                            ...statsForm,
                            certification: { ...statsForm.certification, description: e.target.value },
                          })
                        }
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <label className={labelCls}>Log ID</label>
                      <input
                        type="text"
                        value={statsForm.certification.logId}
                        onChange={(e) =>
                          setStatsForm({
                            ...statsForm,
                            certification: { ...statsForm.certification, logId: e.target.value },
                          })
                        }
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <label className={labelCls}>Badge Image (Upload or URL)</label>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={statsForm.certification.imageUrl}
                          onChange={(e) =>
                            setStatsForm({
                              ...statsForm,
                              certification: { ...statsForm.certification, imageUrl: e.target.value },
                            })
                          }
                          className={inputCls}
                        />
                        <label className={`${btnSecondary} shrink-0`}>
                          <Upload size={14} />
                          Upload
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) =>
                              void handleFileUpload(e.target.files?.[0], 'certifications', (url) =>
                                setStatsForm((prev) => ({
                                  ...prev,
                                  certification: { ...prev.certification, imageUrl: url },
                                }))
                              )
                            }
                          />
                        </label>
                      </div>
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  disabled={busy}
                  onClick={() =>
                    void withSave(() => saveCodingStats(statsForm), 'Saved Coding Stats')
                  }
                  className={btnPrimary}
                >
                  <Save size={14} />
                  Save Coding Stats
                </button>
              </div>
            </div>
          )}

          {/* 6. CURRENTLY BUILDING */}
          {activeTab === 'building' && (
            <div className={cardCls}>
              <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
                <div>
                  <h2 className="text-lg font-bold font-heading">Currently Building (Lab Logs)</h2>
                  <p className="text-xs text-zinc-400">
                    Manage active R&D experiments, status pills, and terminal log snippets.
                  </p>
                </div>
                <div className="flex gap-2">
                  {usingFallbackBuilding && (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() =>
                        void withSave(
                          () => seedSectionDefaults('building'),
                          'Imported Lab Logs to Supabase'
                        )
                      }
                      className={btnSecondary}
                    >
                      Import Current Labs
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setBuildForm(emptyBuildingForm(currentlyBuilding.length + 1))}
                    className={btnSecondary}
                  >
                    <Plus size={14} />
                    New Lab Log
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-6">
                {currentlyBuilding.map((b) => (
                  <div
                    key={b.id}
                    className="p-3.5 rounded-2xl bg-[#090a0d] border border-white/[0.08] flex flex-col justify-between gap-3"
                  >
                    <div>
                      <span className="text-[10px] font-mono text-zinc-400 uppercase">{b.tag}</span>
                      <p className="text-sm font-semibold text-white mt-0.5">{b.title}</p>
                      <p className="text-[10px] font-mono text-emerald-400 mt-1">{b.statusText}</p>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button type="button" onClick={() => setBuildForm(b)} className={btnSecondary}>
                        Edit
                      </button>
                      {!usingFallbackBuilding && (
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() =>
                            void withSave(() => deleteBuildingItem(b.id), `Deleted ${b.title}`)
                          }
                          className="p-2 rounded-xl bg-white/[0.04] border border-white/10 text-zinc-400 hover:text-rose-400 cursor-pointer"
                        >
                          <Trash2 size={14} />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              <div className="border-t border-white/10 pt-5 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className={labelCls}>Experiment Title</label>
                    <input
                      type="text"
                      value={buildForm.title}
                      onChange={(e) => setBuildForm({ ...buildForm, title: e.target.value })}
                      className={inputCls}
                      placeholder="AetherVoice AI"
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Tag Pill</label>
                    <input
                      type="text"
                      value={buildForm.tag}
                      onChange={(e) => setBuildForm({ ...buildForm, tag: e.target.value })}
                      className={inputCls}
                      placeholder="VOICE SYNTHESIS"
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Status</label>
                    <select
                      value={buildForm.status}
                      onChange={(e) =>
                        setBuildForm({
                          ...buildForm,
                          status: e.target.value as BuildingExperiment['status'],
                        })
                      }
                      className={inputCls}
                    >
                      <option value="active">Active (Green Pulse)</option>
                      <option value="alpha">Alpha (Cyan)</option>
                      <option value="research">Research (Amber)</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className={labelCls}>Status Badge Text</label>
                    <input
                      type="text"
                      value={buildForm.statusText}
                      onChange={(e) => setBuildForm({ ...buildForm, statusText: e.target.value })}
                      className={inputCls}
                      placeholder="TRAINING MODEL"
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Sort Order</label>
                    <input
                      type="number"
                      value={buildForm.sortOrder}
                      onChange={(e) =>
                        setBuildForm({ ...buildForm, sortOrder: Number(e.target.value) || 1 })
                      }
                      className={inputCls}
                    />
                  </div>
                </div>

                <div>
                  <label className={labelCls}>Description</label>
                  <textarea
                    rows={2}
                    value={buildForm.description}
                    onChange={(e) => setBuildForm({ ...buildForm, description: e.target.value })}
                    className={inputCls}
                  />
                </div>

                <div>
                  <label className={labelCls}>Terminal Log Code Snippet</label>
                  <textarea
                    rows={4}
                    value={buildForm.codeSnippet}
                    onChange={(e) => setBuildForm({ ...buildForm, codeSnippet: e.target.value })}
                    className={`${inputCls} font-mono text-xs`}
                    placeholder="import model&#10;model.train()"
                  />
                </div>

                <button
                  type="button"
                  disabled={busy}
                  onClick={() =>
                    void withSave(async () => {
                      if (!buildForm.title.trim()) throw new Error('Experiment title is required.');
                      await saveBuildingItem(buildForm);
                      setBuildForm(emptyBuildingForm(currentlyBuilding.length + 2));
                    }, 'Saved Lab Log')
                  }
                  className={btnPrimary}
                >
                  <Save size={14} />
                  Save Lab Log
                </button>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default AdminDashboard;
