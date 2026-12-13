import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { projectsList, type Project } from '../data/projectsData';
import {
  isLocalAssetUrl,
  isSupabaseConfigured,
  supabase,
  uploadLocalAssetUrlToStorage,
} from '../lib/supabase';

export interface AboutData {
  cvUrl: string;
  bioParagraphs: string[];
}

export interface ExperienceItem {
  id: number;
  sortOrder: number;
  type: 'edu' | 'exp' | 'ach';
  date: string;
  title: string;
  subtitle: string;
  details: string[];
}

export interface AchievementMetric {
  id: string;
  value: number;
  suffix: string;
  label: string;
  telemetry: string;
  barWidth: string;
  accentHex: string;
}

export interface AchievementAccolade {
  id: number;
  sortOrder: number;
  code: string;
  badge: string;
  title: string;
  subtitle: string;
  description: string;
  accentHex: string;
  secondaryHex: string;
  ditherImage?: string;
}

export interface CodingStatsConfig {
  githubUsername: string;
  leetcode: {
    totalSolved: number;
    totalGoal: number;
    easySolved: number;
    easyTotal: number;
    mediumSolved: number;
    mediumTotal: number;
    hardSolved: number;
    hardTotal: number;
    globalRank: string;
    rating: string;
    streak: string;
  };
  certification: {
    name: string;
    description: string;
    imageUrl: string;
    logId: string;
    statusText: string;
  };
  neuralCore: {
    clkFreq: string;
    neuralNodes: string;
    modelWeights: string;
  };
}

export interface BuildingExperiment {
  id: number;
  sortOrder: number;
  title: string;
  tag: string;
  status: 'active' | 'alpha' | 'research';
  statusText: string;
  description: string;
  codeSnippet: string;
}

export const DEFAULT_ABOUT: AboutData = {
  cvUrl: '/resume/Aryan_Resume.pdf',
  bioParagraphs: [
    'I’m Aryan Khandare, a product-focused AI & ML Engineer and Full Stack Developer.',
    'I build systems that bridge the gap between machine intelligence and immersive, pixel-perfect user experiences.',
    'My expertise spans modern neural network architectures, custom large language model integrations, and high-performance full-stack engineering. By combining advanced math with clean engineering, I create products that solve real-world problems.',
  ],
};

export const DEFAULT_EXPERIENCES: ExperienceItem[] = [
  {
    id: 1,
    sortOrder: 1,
    type: 'edu',
    date: '2024 - PRESENT',
    title: 'CSE AI & ML Specialization',
    subtitle: 'Advanced Degree in Machine Learning Systems',
    details: [
      'Intensive research in Deep Learning architectures, Transformers, NLP, and Computer Vision.',
      'Developing and optimizing custom LLM fine-tuning pipelines and RAG database architectures.',
    ],
  },
  {
    id: 2,
    sortOrder: 2,
    type: 'edu',
    date: '2021 - 2024',
    title: 'Diploma in Computer Science & Engineering',
    subtitle: 'Core Foundation Engineering',
    details: [
      'Graduated with honors, focusing on Data Structures, Algorithms, OOP, Database Systems, and Operating Systems.',
      'Completed major project involving automated multi-thread tracking applications.',
    ],
  },
  {
    id: 3,
    sortOrder: 3,
    type: 'ach',
    date: '2025',
    title: 'National & Regional Hackathons',
    subtitle: 'Rapid Prototype Engineering & AI Solutions',
    details: [
      'Won 1st Place in Local AI Innovation Challenge by building a working Computer Vision assistant in 36 hours.',
      'Spearheaded full-stack implementation and model deployments in multiple regional hackathons.',
    ],
  },
  {
    id: 4,
    sortOrder: 4,
    type: 'exp',
    date: '2025',
    title: 'Research Paper Presentations',
    subtitle: 'Deepfake & AI Pattern Classifiers Research',
    details: [
      'Published/presented work exploring automated classifier models and high-throughput vector storage databases.',
      'Collaborated on optimization paradigms for deploying complex neural nets onto edge devices.',
    ],
  },
  {
    id: 5,
    sortOrder: 5,
    type: 'ach',
    date: 'CONTINUOUS',
    title: 'Professional Certifications',
    subtitle: 'Advanced AI & Full-Stack Credentials',
    details: [
      'TensorFlow Developer Certification, DeepLearning.AI Specializations.',
      'Completed production-grade backend, cloud deployments, and web security credentials.',
    ],
  },
];

// Reset Achievements to ZERO by default so real data can be added via /admin
export const DEFAULT_ACHIEVEMENT_METRICS: AchievementMetric[] = [
  {
    id: 'M—01',
    value: 0,
    suffix: '+',
    label: 'Hackathon Victories',
    telemetry: 'WIN_RATE // READY',
    barWidth: '0%',
    accentHex: '#f59e0b',
  },
  {
    id: 'M—02',
    value: 0,
    suffix: '+',
    label: 'LeetCode Solved',
    telemetry: 'ALGO_TRACK // READY',
    barWidth: '0%',
    accentHex: '#e2e8f0',
  },
  {
    id: 'M—03',
    value: 0,
    suffix: '+',
    label: 'GitHub Contributions',
    telemetry: 'COMMIT_LOG // READY',
    barWidth: '0%',
    accentHex: '#34d399',
  },
  {
    id: 'M—04',
    value: 0,
    suffix: '',
    label: 'Research Papers',
    telemetry: 'CV_SYSTEMS // READY',
    barWidth: '0%',
    accentHex: '#f4f1ea',
  },
];

export const DEFAULT_CODING_STATS: CodingStatsConfig = {
  githubUsername: 'AryanKhandare',
  leetcode: {
    totalSolved: 500,
    totalGoal: 720,
    easySolved: 180,
    easyTotal: 220,
    mediumSolved: 280,
    mediumTotal: 400,
    hardSolved: 40,
    hardTotal: 100,
    globalRank: 'Top 6.8%',
    rating: '1,842',
    streak: '24 Days',
  },
  certification: {
    name: 'Azure Data Fundamentals',
    description: 'DP-900 Certified',
    imageUrl: '/badges/microsoft-certified-azure-data-fundamentals.png',
    logId: 'DP-900_CERT',
    statusText: 'Verified Active',
  },
  neuralCore: {
    clkFreq: '4.8 GHZ',
    neuralNodes: '2,048',
    modelWeights: '16B FP8',
  },
};

export const DEFAULT_BUILDING: BuildingExperiment[] = [
  {
    id: 1,
    sortOrder: 1,
    title: 'AetherVoice AI',
    tag: 'VOICE SYNTHESIS',
    status: 'active',
    statusText: 'TRAINING MODEL',
    description:
      'Developing high-fidelity, low-latency conversational speech synthesis cloning, utilizing WebRTC and PyTorch backends.',
    codeSnippet:
      'import voice_cloner as vc\nmodel = vc.load("aethervoice-v2")\nmodel.synthesize(text, voice_reference)',
  },
  {
    id: 2,
    sortOrder: 2,
    title: 'Deepfake Classifier',
    tag: 'COMPUTER VISION',
    status: 'alpha',
    statusText: 'TESTING SYSTEM',
    description:
      'Building deep neural network classification tools detecting minor facial compression and warp artifacts in spatial-temporal domains.',
    codeSnippet:
      'def detect_deepfake(frame):\n  face = crop_face(frame)\n  return classifier.predict(face)',
  },
  {
    id: 3,
    sortOrder: 3,
    title: 'AutoRAG Multi-Agent',
    tag: 'LLM & AGENTS',
    status: 'research',
    statusText: 'PROTOTYPING',
    description:
      'An autonomous agent network routing semantic knowledge queries dynamically across separate vector stores depending on target confidence.',
    codeSnippet:
      'agent = AutoRAGAgent(stores=[pincone_db, chroma_db])\nresponse = agent.route(query)',
  },
];

interface PortfolioContextValue {
  about: AboutData;
  projects: Project[];
  usingFallbackProjects: boolean;
  experiences: ExperienceItem[];
  usingFallbackExperiences: boolean;
  achievementMetrics: AchievementMetric[];
  achievements: AchievementAccolade[];
  codingStatsConfig: CodingStatsConfig;
  currentlyBuilding: BuildingExperiment[];
  usingFallbackBuilding: boolean;
  isRealtimeConnected: boolean;
  loading: boolean;
  refreshAll: () => Promise<void>;
  saveAbout: (data: AboutData) => Promise<void>;
  saveProject: (project: Omit<Project, 'id'> & { id?: number; sortOrder?: number }) => Promise<void>;
  deleteProject: (id: number) => Promise<void>;
  saveExperience: (item: Omit<ExperienceItem, 'id'> & { id?: number }) => Promise<void>;
  deleteExperience: (id: number) => Promise<void>;
  saveAchievementMetrics: (metrics: AchievementMetric[]) => Promise<void>;
  saveAchievement: (item: Omit<AchievementAccolade, 'id'> & { id?: number }) => Promise<void>;
  deleteAchievement: (id: number) => Promise<void>;
  saveCodingStats: (config: CodingStatsConfig) => Promise<void>;
  saveBuildingItem: (item: Omit<BuildingExperiment, 'id'> & { id?: number }) => Promise<void>;
  deleteBuildingItem: (id: number) => Promise<void>;
  seedSectionDefaults: (section: 'projects' | 'experiences' | 'building') => Promise<void>;
  migrateAllToDatabase: () => Promise<{ uploadedAssets: number; migratedSections: string[] }>;
}

const CMS_CACHE_KEY = 'portfolio_cms_cache_v1';

interface CachedPortfolioState {
  about?: AboutData;
  projects?: Project[];
  experiences?: ExperienceItem[];
  achievementMetrics?: AchievementMetric[];
  achievements?: AchievementAccolade[];
  codingStatsConfig?: CodingStatsConfig;
  currentlyBuilding?: BuildingExperiment[];
}

function readCachedState(): CachedPortfolioState {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(CMS_CACHE_KEY);
    return raw ? (JSON.parse(raw) as CachedPortfolioState) : {};
  } catch {
    return {};
  }
}

function writeCachedState(patch: Partial<CachedPortfolioState>): void {
  if (typeof window === 'undefined') return;
  try {
    const prev = readCachedState();
    window.localStorage.setItem(CMS_CACHE_KEY, JSON.stringify({ ...prev, ...patch }));
  } catch {
    // Ignore storage quota or private-mode errors
  }
}

const PortfolioContext = createContext<PortfolioContextValue | null>(null);

function mapProjectRow(row: Record<string, unknown>): Project {
  return {
    id: Number(row.id),
    slug: String(row.slug ?? ''),
    title: String(row.title ?? ''),
    category: String(row.category ?? ''),
    subtitle: String(row.subtitle ?? ''),
    image: String(row.image ?? ''),
    problem: String(row.problem ?? ''),
    solution: String(row.solution ?? ''),
    challenges: String(row.challenges ?? ''),
    features: Array.isArray(row.features) ? (row.features as string[]) : [],
    techStack: Array.isArray(row.tech_stack) ? (row.tech_stack as string[]) : [],
    architecture: String(row.architecture ?? ''),
    githubUrl: String(row.github_url ?? ''),
    demoUrl: String(row.demo_url ?? ''),
    videoUrl: row.video_url ? String(row.video_url) : undefined,
    gallery: Array.isArray(row.gallery) ? (row.gallery as string[]) : [],
    isMobileOnly: Boolean(row.is_mobile_only),
    mobileImages: Array.isArray(row.mobile_images) ? (row.mobile_images as string[]) : undefined,
    isLaptopMockupImage: Boolean(row.is_laptop_mockup_image),
    mockupImage: row.mockup_image ? String(row.mockup_image) : undefined,
  };
}

function mapExperienceRow(row: Record<string, unknown>): ExperienceItem {
  const rawType = String(row.type ?? 'exp');
  const type: ExperienceItem['type'] =
    rawType === 'edu' || rawType === 'ach' ? rawType : 'exp';

  return {
    id: Number(row.id),
    sortOrder: Number(row.sort_order ?? 0),
    type,
    date: String(row.date ?? ''),
    title: String(row.title ?? ''),
    subtitle: String(row.subtitle ?? ''),
    details: Array.isArray(row.details) ? (row.details as string[]) : [],
  };
}

function mapAchievementRow(row: Record<string, unknown>): AchievementAccolade {
  return {
    id: Number(row.id),
    sortOrder: Number(row.sort_order ?? 0),
    code: String(row.code ?? '01'),
    badge: String(row.badge ?? ''),
    title: String(row.title ?? ''),
    subtitle: String(row.subtitle ?? ''),
    description: String(row.description ?? ''),
    accentHex: String(row.accent_hex ?? '#f59e0b'),
    secondaryHex: String(row.secondary_hex ?? '#f4f1ea'),
    ditherImage: row.dither_image ? String(row.dither_image) : undefined,
  };
}

function mapBuildingRow(row: Record<string, unknown>): BuildingExperiment {
  const rawStatus = String(row.status ?? 'active');
  const status: BuildingExperiment['status'] =
    rawStatus === 'alpha' || rawStatus === 'research' ? rawStatus : 'active';

  return {
    id: Number(row.id),
    sortOrder: Number(row.sort_order ?? 0),
    title: String(row.title ?? ''),
    tag: String(row.tag ?? ''),
    status,
    statusText: String(row.status_text ?? ''),
    description: String(row.description ?? ''),
    codeSnippet: String(row.code_snippet ?? ''),
  };
}

export const PortfolioProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [cachedInitial] = useState<CachedPortfolioState>(() => readCachedState());

  const [about, setAbout] = useState<AboutData>(() => cachedInitial.about ?? DEFAULT_ABOUT);
  const [projects, setProjects] = useState<Project[]>(() =>
    cachedInitial.projects?.length ? cachedInitial.projects : projectsList
  );
  const [usingFallbackProjects, setUsingFallbackProjects] = useState(() => !cachedInitial.projects?.length);
  const [experiences, setExperiences] = useState<ExperienceItem[]>(() =>
    cachedInitial.experiences?.length ? cachedInitial.experiences : DEFAULT_EXPERIENCES
  );
  const [usingFallbackExperiences, setUsingFallbackExperiences] = useState(
    () => !cachedInitial.experiences?.length
  );
  const [achievementMetrics, setAchievementMetrics] = useState<AchievementMetric[]>(
    () => cachedInitial.achievementMetrics ?? DEFAULT_ACHIEVEMENT_METRICS
  );
  const [achievements, setAchievements] = useState<AchievementAccolade[]>(
    () => cachedInitial.achievements ?? []
  );
  const [codingStatsConfig, setCodingStatsConfig] = useState<CodingStatsConfig>(
    () => cachedInitial.codingStatsConfig ?? DEFAULT_CODING_STATS
  );
  const [currentlyBuilding, setCurrentlyBuilding] = useState<BuildingExperiment[]>(() =>
    cachedInitial.currentlyBuilding?.length ? cachedInitial.currentlyBuilding : DEFAULT_BUILDING
  );
  const [usingFallbackBuilding, setUsingFallbackBuilding] = useState(
    () => !cachedInitial.currentlyBuilding?.length
  );
  const [isRealtimeConnected, setIsRealtimeConnected] = useState(false);
  const [loading, setLoading] = useState(() => isSupabaseConfigured && !cachedInitial.projects?.length);

  const fetchSettings = useCallback(async () => {
    if (!supabase) return;
    const { data, error } = await supabase.from('portfolio_settings').select('id, data');
    if (error || !data) return;

    for (const row of data) {
      if (row.id === 'about' && row.data) {
        const nextAbout: AboutData = {
          cvUrl: row.data.cvUrl || DEFAULT_ABOUT.cvUrl,
          bioParagraphs:
            Array.isArray(row.data.bioParagraphs) && row.data.bioParagraphs.length > 0
              ? row.data.bioParagraphs
              : DEFAULT_ABOUT.bioParagraphs,
        };
        setAbout(nextAbout);
        writeCachedState({ about: nextAbout });
      } else if (row.id === 'achievement_metrics' && Array.isArray(row.data?.metrics)) {
        setAchievementMetrics(row.data.metrics);
        writeCachedState({ achievementMetrics: row.data.metrics });
      } else if (row.id === 'coding_stats' && row.data) {
        const nextStats: CodingStatsConfig = {
          githubUsername: row.data.githubUsername || DEFAULT_CODING_STATS.githubUsername,
          leetcode: { ...DEFAULT_CODING_STATS.leetcode, ...(row.data.leetcode || {}) },
          certification: { ...DEFAULT_CODING_STATS.certification, ...(row.data.certification || {}) },
          neuralCore: { ...DEFAULT_CODING_STATS.neuralCore, ...(row.data.neuralCore || {}) },
        };
        setCodingStatsConfig(nextStats);
        writeCachedState({ codingStatsConfig: nextStats });
      }
    }
  }, []);

  const fetchProjects = useCallback(async () => {
    if (!supabase) return;
    const { data, error } = await supabase
      .from('portfolio_projects')
      .select('*')
      .order('sort_order', { ascending: true })
      .order('id', { ascending: true });

    if (error || !data) return;
    if (data.length > 0) {
      const mapped = data.map(mapProjectRow);
      setProjects(mapped);
      setUsingFallbackProjects(false);
      writeCachedState({ projects: mapped });
    } else {
      setProjects(projectsList);
      setUsingFallbackProjects(true);
    }
  }, []);

  const fetchExperiences = useCallback(async () => {
    if (!supabase) return;
    const { data, error } = await supabase
      .from('portfolio_experiences')
      .select('*')
      .order('sort_order', { ascending: true })
      .order('id', { ascending: true });

    if (error || !data) return;
    if (data.length > 0) {
      const mapped = data.map(mapExperienceRow);
      setExperiences(mapped);
      setUsingFallbackExperiences(false);
      writeCachedState({ experiences: mapped });
    } else {
      setExperiences(DEFAULT_EXPERIENCES);
      setUsingFallbackExperiences(true);
    }
  }, []);

  const fetchAchievements = useCallback(async () => {
    if (!supabase) return;
    const { data, error } = await supabase
      .from('portfolio_achievements')
      .select('*')
      .order('sort_order', { ascending: true })
      .order('id', { ascending: true });

    if (error || !data) return;
    const mapped = data.map(mapAchievementRow);
    setAchievements(mapped);
    writeCachedState({ achievements: mapped });
  }, []);

  const fetchBuilding = useCallback(async () => {
    if (!supabase) return;
    const { data, error } = await supabase
      .from('portfolio_building')
      .select('*')
      .order('sort_order', { ascending: true })
      .order('id', { ascending: true });

    if (error || !data) return;
    if (data.length > 0) {
      const mapped = data.map(mapBuildingRow);
      setCurrentlyBuilding(mapped);
      setUsingFallbackBuilding(false);
      writeCachedState({ currentlyBuilding: mapped });
    } else {
      setCurrentlyBuilding(DEFAULT_BUILDING);
      setUsingFallbackBuilding(true);
    }
  }, []);

  const refreshAll = useCallback(async () => {
    if (!supabase) {
      setLoading(false);
      return;
    }
    setLoading(true);
    await Promise.allSettled([
      fetchSettings(),
      fetchProjects(),
      fetchExperiences(),
      fetchAchievements(),
      fetchBuilding(),
    ]);
    setLoading(false);
  }, [fetchSettings, fetchProjects, fetchExperiences, fetchAchievements, fetchBuilding]);

  useEffect(() => {
    refreshAll();
    if (!supabase) return;

    const channel = supabase
      .channel('portfolio-realtime')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'portfolio_settings' }, () => {
        void fetchSettings();
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'portfolio_projects' }, () => {
        void fetchProjects();
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'portfolio_experiences' }, () => {
        void fetchExperiences();
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'portfolio_achievements' }, () => {
        void fetchAchievements();
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'portfolio_building' }, () => {
        void fetchBuilding();
      })
      .subscribe((status) => {
        setIsRealtimeConnected(status === 'SUBSCRIBED');
      });

    return () => {
      void supabase?.removeChannel(channel);
    };
  }, [refreshAll, fetchSettings, fetchProjects, fetchExperiences, fetchAchievements, fetchBuilding]);

  const requireClient = () => {
    if (!supabase) {
      throw new Error('Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to .env.local.');
    }
    return supabase;
  };

  const saveAbout = async (data: AboutData) => {
    const client = requireClient();
    const { error } = await client
      .from('portfolio_settings')
      .upsert({ id: 'about', data, updated_at: new Date().toISOString() });
    if (error) throw error;
    setAbout(data);
  };

  const saveProject = async (project: Omit<Project, 'id'> & { id?: number; sortOrder?: number }) => {
    const client = requireClient();
    const payload = {
      sort_order: project.sortOrder ?? projects.length + 1,
      slug: project.slug,
      title: project.title,
      category: project.category,
      subtitle: project.subtitle,
      image: project.image,
      problem: project.problem,
      solution: project.solution,
      challenges: project.challenges,
      features: project.features,
      tech_stack: project.techStack,
      architecture: project.architecture,
      github_url: project.githubUrl,
      demo_url: project.demoUrl,
      video_url: project.videoUrl ?? '',
      gallery: project.gallery,
      is_mobile_only: Boolean(project.isMobileOnly),
      mobile_images: project.mobileImages ?? [],
      is_laptop_mockup_image: Boolean(project.isLaptopMockupImage),
      mockup_image: project.mockupImage ?? '',
      updated_at: new Date().toISOString(),
    };

    if (project.id && !usingFallbackProjects) {
      const { error } = await client.from('portfolio_projects').update(payload).eq('id', project.id);
      if (error) throw error;
    } else {
      const { error } = await client.from('portfolio_projects').insert(payload);
      if (error) throw error;
    }
    await fetchProjects();
  };

  const deleteProject = async (id: number) => {
    const client = requireClient();
    const { error } = await client.from('portfolio_projects').delete().eq('id', id);
    if (error) throw error;
    await fetchProjects();
  };

  const saveExperience = async (item: Omit<ExperienceItem, 'id'> & { id?: number }) => {
    const client = requireClient();
    const payload = {
      sort_order: item.sortOrder,
      type: item.type,
      date: item.date,
      title: item.title,
      subtitle: item.subtitle,
      details: item.details,
      updated_at: new Date().toISOString(),
    };

    if (item.id && !usingFallbackExperiences) {
      const { error } = await client.from('portfolio_experiences').update(payload).eq('id', item.id);
      if (error) throw error;
    } else {
      const { error } = await client.from('portfolio_experiences').insert(payload);
      if (error) throw error;
    }
    await fetchExperiences();
  };

  const deleteExperience = async (id: number) => {
    const client = requireClient();
    const { error } = await client.from('portfolio_experiences').delete().eq('id', id);
    if (error) throw error;
    await fetchExperiences();
  };

  const saveAchievementMetrics = async (metrics: AchievementMetric[]) => {
    const client = requireClient();
    const { error } = await client
      .from('portfolio_settings')
      .upsert({ id: 'achievement_metrics', data: { metrics }, updated_at: new Date().toISOString() });
    if (error) throw error;
    setAchievementMetrics(metrics);
  };

  const saveAchievement = async (item: Omit<AchievementAccolade, 'id'> & { id?: number }) => {
    const client = requireClient();
    const payload = {
      sort_order: item.sortOrder,
      code: item.code,
      badge: item.badge,
      title: item.title,
      subtitle: item.subtitle,
      description: item.description,
      accent_hex: item.accentHex,
      secondary_hex: item.secondaryHex,
      dither_image: item.ditherImage ?? '',
      updated_at: new Date().toISOString(),
    };

    if (item.id) {
      const { error } = await client.from('portfolio_achievements').update(payload).eq('id', item.id);
      if (error) throw error;
    } else {
      const { error } = await client.from('portfolio_achievements').insert(payload);
      if (error) throw error;
    }
    await fetchAchievements();
  };

  const deleteAchievement = async (id: number) => {
    const client = requireClient();
    const { error } = await client.from('portfolio_achievements').delete().eq('id', id);
    if (error) throw error;
    await fetchAchievements();
  };

  const saveCodingStats = async (config: CodingStatsConfig) => {
    const client = requireClient();
    const { error } = await client
      .from('portfolio_settings')
      .upsert({ id: 'coding_stats', data: config, updated_at: new Date().toISOString() });
    if (error) throw error;
    setCodingStatsConfig(config);
  };

  const saveBuildingItem = async (item: Omit<BuildingExperiment, 'id'> & { id?: number }) => {
    const client = requireClient();
    const payload = {
      sort_order: item.sortOrder,
      title: item.title,
      tag: item.tag,
      status: item.status,
      status_text: item.statusText,
      description: item.description,
      code_snippet: item.codeSnippet,
      updated_at: new Date().toISOString(),
    };

    if (item.id && !usingFallbackBuilding) {
      const { error } = await client.from('portfolio_building').update(payload).eq('id', item.id);
      if (error) throw error;
    } else {
      const { error } = await client.from('portfolio_building').insert(payload);
      if (error) throw error;
    }
    await fetchBuilding();
  };

  const deleteBuildingItem = async (id: number) => {
    const client = requireClient();
    const { error } = await client.from('portfolio_building').delete().eq('id', id);
    if (error) throw error;
    await fetchBuilding();
  };

  const uploadWithDedupe = async (
    assetUrl: string | undefined,
    folder: 'cv' | 'projects' | 'certifications' | 'achievements',
    cache: Map<string, Promise<string>>,
    hint?: string
  ): Promise<string> => {
    if (!assetUrl) return '';
    if (!isLocalAssetUrl(assetUrl)) return assetUrl;
    const cached = cache.get(assetUrl);
    if (cached) return cached;
    const promise = uploadLocalAssetUrlToStorage(assetUrl, folder, hint);
    cache.set(assetUrl, promise);
    return promise;
  };

  const seedSectionDefaults = async (section: 'projects' | 'experiences' | 'building') => {
    const client = requireClient();
    if (section === 'projects') {
      const uploadCache = new Map<string, Promise<string>>();
      const rows = await Promise.all(
        projectsList.map(async (p, idx) => {
          const [image, gallery, mobileImages, mockupImage, videoUrl] = await Promise.all([
            uploadWithDedupe(p.image, 'projects', uploadCache, `${p.slug}-cover`),
            Promise.all(
              p.gallery.map((url, gIdx) =>
                uploadWithDedupe(url, 'projects', uploadCache, `${p.slug}-gallery-${gIdx + 1}`)
              )
            ),
            Promise.all(
              (p.mobileImages ?? []).map((url, mIdx) =>
                uploadWithDedupe(url, 'projects', uploadCache, `${p.slug}-mobile-${mIdx + 1}`)
              )
            ),
            uploadWithDedupe(p.mockupImage, 'projects', uploadCache, `${p.slug}-mockup`),
            uploadWithDedupe(p.videoUrl, 'projects', uploadCache, `${p.slug}-video`),
          ]);

          return {
            sort_order: idx + 1,
            slug: p.slug,
            title: p.title,
            category: p.category,
            subtitle: p.subtitle,
            image,
            problem: p.problem,
            solution: p.solution,
            challenges: p.challenges,
            features: p.features,
            tech_stack: p.techStack,
            architecture: p.architecture,
            github_url: p.githubUrl,
            demo_url: p.demoUrl,
            video_url: videoUrl,
            gallery,
            is_mobile_only: Boolean(p.isMobileOnly),
            mobile_images: mobileImages,
            is_laptop_mockup_image: Boolean(p.isLaptopMockupImage),
            mockup_image: mockupImage,
          };
        })
      );
      const { error } = await client.from('portfolio_projects').upsert(rows, { onConflict: 'slug' });
      if (error) throw error;
      await fetchProjects();
    } else if (section === 'experiences') {
      const rows = DEFAULT_EXPERIENCES.map((e) => ({
        sort_order: e.sortOrder,
        type: e.type,
        date: e.date,
        title: e.title,
        subtitle: e.subtitle,
        details: e.details,
      }));
      const { error } = await client.from('portfolio_experiences').insert(rows);
      if (error) throw error;
      await fetchExperiences();
    } else if (section === 'building') {
      const rows = DEFAULT_BUILDING.map((b) => ({
        sort_order: b.sortOrder,
        title: b.title,
        tag: b.tag,
        status: b.status,
        status_text: b.statusText,
        description: b.description,
        code_snippet: b.codeSnippet,
      }));
      const { error } = await client.from('portfolio_building').insert(rows);
      if (error) throw error;
      await fetchBuilding();
    }
  };

  const migrateAllToDatabase = async (): Promise<{ uploadedAssets: number; migratedSections: string[] }> => {
    const client = requireClient();
    const uploadCache = new Map<string, Promise<string>>();
    const migratedSections: string[] = [];

    // 1. Migrate About + CV PDF
    if (isLocalAssetUrl(about.cvUrl) || about.cvUrl === DEFAULT_ABOUT.cvUrl) {
      const uploadedCvUrl = await uploadWithDedupe(
        about.cvUrl || DEFAULT_ABOUT.cvUrl,
        'cv',
        uploadCache,
        'Aryan_Resume.pdf'
      );
      await saveAbout({ ...about, cvUrl: uploadedCvUrl });
      migratedSections.push('About & CV');
    }

    // 2. Migrate CodingStats certification badge
    if (isLocalAssetUrl(codingStatsConfig.certification.imageUrl)) {
      const uploadedBadgeUrl = await uploadWithDedupe(
        codingStatsConfig.certification.imageUrl,
        'certifications',
        uploadCache,
        'certification-badge'
      );
      await saveCodingStats({
        ...codingStatsConfig,
        certification: {
          ...codingStatsConfig.certification,
          imageUrl: uploadedBadgeUrl,
        },
      });
      migratedSections.push('Coding Stats Badge');
    }

    // 3. Migrate Projects (either starter defaults or existing rows still pointing at local assets)
    const sourceProjects = usingFallbackProjects ? projectsList : projects;
    const hasLocalProjectAssets =
      usingFallbackProjects ||
      sourceProjects.some(
        (p) =>
          isLocalAssetUrl(p.image) ||
          isLocalAssetUrl(p.mockupImage) ||
          isLocalAssetUrl(p.videoUrl) ||
          p.gallery.some(isLocalAssetUrl) ||
          (p.mobileImages ?? []).some(isLocalAssetUrl)
      );

    if (hasLocalProjectAssets) {
      const rows = await Promise.all(
        sourceProjects.map(async (p, idx) => {
          const [image, gallery, mobileImages, mockupImage, videoUrl] = await Promise.all([
            uploadWithDedupe(p.image, 'projects', uploadCache, `${p.slug}-cover`),
            Promise.all(
              p.gallery.map((url, gIdx) =>
                uploadWithDedupe(url, 'projects', uploadCache, `${p.slug}-gallery-${gIdx + 1}`)
              )
            ),
            Promise.all(
              (p.mobileImages ?? []).map((url, mIdx) =>
                uploadWithDedupe(url, 'projects', uploadCache, `${p.slug}-mobile-${mIdx + 1}`)
              )
            ),
            uploadWithDedupe(p.mockupImage, 'projects', uploadCache, `${p.slug}-mockup`),
            uploadWithDedupe(p.videoUrl, 'projects', uploadCache, `${p.slug}-video`),
          ]);

          return {
            sort_order: idx + 1,
            slug: p.slug,
            title: p.title,
            category: p.category,
            subtitle: p.subtitle,
            image,
            problem: p.problem,
            solution: p.solution,
            challenges: p.challenges,
            features: p.features,
            tech_stack: p.techStack,
            architecture: p.architecture,
            github_url: p.githubUrl,
            demo_url: p.demoUrl,
            video_url: videoUrl,
            gallery,
            is_mobile_only: Boolean(p.isMobileOnly),
            mobile_images: mobileImages,
            is_laptop_mockup_image: Boolean(p.isLaptopMockupImage),
            mockup_image: mockupImage,
            updated_at: new Date().toISOString(),
          };
        })
      );
      const { error } = await client.from('portfolio_projects').upsert(rows, { onConflict: 'slug' });
      if (error) throw error;
      await fetchProjects();
      migratedSections.push('Projects');
    }

    // 4. Seed Experiences if still fallback
    if (usingFallbackExperiences) {
      await seedSectionDefaults('experiences');
      migratedSections.push('Experiences');
    }

    // 5. Seed Currently Building if still fallback
    if (usingFallbackBuilding) {
      await seedSectionDefaults('building');
      migratedSections.push('Currently Building');
    }

    return {
      uploadedAssets: uploadCache.size,
      migratedSections,
    };
  };

  return (
    <PortfolioContext.Provider
      value={{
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
        loading,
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
      }}
    >
      {children}
    </PortfolioContext.Provider>
  );
};

export function usePortfolio(): PortfolioContextValue {
  const ctx = useContext(PortfolioContext);
  if (!ctx) {
    throw new Error('usePortfolio must be used inside <PortfolioProvider>');
  }
  return ctx;
}
