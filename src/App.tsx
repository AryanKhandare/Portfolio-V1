import { Suspense, lazy, useEffect, useState, useRef, useCallback, useMemo } from 'react';
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  useLocation,
  useNavigate,
  useNavigationType,
  useParams,
} from 'react-router-dom';
import Lenis from 'lenis';

// Critical above-the-fold sections & chrome
import Hero from './sections/Hero';
import StaggeredMenu from './components/StaggeredMenu';
import Preloader from './components/Preloader';
import LogoLoop from './components/LogoLoop';
import { RouteMeta } from './components/RouteMeta';
import { type Project } from './data/projectsData';
import { PortfolioProvider, usePortfolio } from './context/PortfolioContext';
import { NavigationProvider } from './context/NavigationContext';
import {
  SECTION_ROUTES,
  ROUTE_BY_PATH,
  ROUTE_BY_SECTION_ID,
  normalizeSectionPath,
} from './routes/routes';

// Lazy-loaded below-the-fold sections & secondary routes to keep initial JS bundle lean
const loadAbout = () => import('./sections/About');
const loadSkills = () => import('./sections/Skills');
const loadProjects = () => import('./sections/Projects');
const loadExperience = () => import('./sections/Experience');
const loadDoubleRibbonMarquee = () => import('./components/DoubleRibbonMarquee');
const loadAchievements = () => import('./sections/Achievements');
const loadCodingStats = () => import('./sections/CodingStats');
const loadCurrentlyBuilding = () => import('./sections/CurrentlyBuilding');
const loadIdentityCard = () => import('./sections/IdentityCard');
const loadContact = () => import('./sections/Contact');
const loadFooter = () => import('./sections/Footer');
const loadProjectDetail = () => import('./sections/ProjectDetail');

const About = lazy(loadAbout);
const Skills = lazy(loadSkills);
const Projects = lazy(loadProjects);
const Experience = lazy(loadExperience);
const DoubleRibbonMarquee = lazy(loadDoubleRibbonMarquee);
const Achievements = lazy(loadAchievements);
const CodingStats = lazy(loadCodingStats);
const CurrentlyBuilding = lazy(loadCurrentlyBuilding);
const IdentityCard = lazy(loadIdentityCard);
const Contact = lazy(loadContact);
const Footer = lazy(loadFooter);

const ProjectTransitionPreloader = lazy(() => import('./components/ProjectTransitionPreloader'));
const ProjectDetail = lazy(loadProjectDetail);
const AdminDashboard = lazy(() => import('./pages/AdminDashboard'));
const NotFound = lazy(() => import('./pages/NotFound'));

const HOME_SCROLL_STORAGE_KEY = 'portfolio_home_scroll_y';
const PROJECTS_EXPANDED_STORAGE_KEY = 'portfolio_projects_expanded';

const SECTION_LOADERS_BY_ORDER: Array<() => Promise<unknown>> = [
  () => Promise.resolve(),
  loadAbout,
  loadSkills,
  loadProjects,
  loadExperience,
  () => Promise.all([loadDoubleRibbonMarquee(), loadAchievements()]),
  loadCodingStats,
  loadCurrentlyBuilding,
  loadIdentityCard,
  loadContact,
  loadFooter,
];

function preloadSectionsUpTo(maxOrder: number) {
  const limit = Math.min(maxOrder, SECTION_LOADERS_BY_ORDER.length - 1);
  for (let i = 1; i <= limit; i += 1) {
    void SECTION_LOADERS_BY_ORDER[i]();
  }
}

function normalizePath(pathname: string): string {
  const trimmed = pathname.replace(/\/+$/, '');
  return trimmed === '' ? '/' : trimmed;
}

function isProjectDetailPath(pathname: string): boolean {
  return /^\/projects?\/[^/]+$/.test(normalizePath(pathname));
}

function SectionMountedNotifier({ onMounted }: { onMounted?: () => void }) {
  useEffect(() => {
    onMounted?.();
  }, [onMounted]);
  return null;
}

interface LazySectionProps {
  id?: string;
  tag?: 'section' | 'footer';
  fallbackClassName: string;
  rootMargin?: string;
  forceMount?: boolean;
  onSectionMounted?: (id?: string) => void;
  children: React.ReactNode;
}

/**
 * Defers React dynamic import() and heavy subtree mounting until the user approaches
 * the section viewport (or route navigation requests it), preserving anchor IDs & heights.
 */
function LazySection({
  id,
  tag = 'section',
  fallbackClassName,
  rootMargin = '1000px 0px',
  forceMount = false,
  onSectionMounted,
  children,
}: LazySectionProps) {
  const placeholderRef = useRef<HTMLElement>(null);
  const [shouldMount, setShouldMount] = useState(forceMount);

  useEffect(() => {
    if (forceMount && !shouldMount) {
      setShouldMount(true);
    }
  }, [forceMount, shouldMount]);

  useEffect(() => {
    if (shouldMount) return;
    const el = placeholderRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setShouldMount(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShouldMount(true);
          observer.disconnect();
        }
      },
      { rootMargin, threshold: 0 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [shouldMount, rootMargin]);

  const handleMounted = useCallback(() => {
    onSectionMounted?.(id);
  }, [id, onSectionMounted]);

  const FallbackTag = tag;
  const fallback = <FallbackTag id={id} className={fallbackClassName} />;

  if (!shouldMount) {
    return (
      <FallbackTag
        ref={placeholderRef as React.RefObject<HTMLDivElement>}
        id={id}
        className={fallbackClassName}
      />
    );
  }

  return (
    <Suspense fallback={fallback}>
      {children}
      <SectionMountedNotifier onMounted={handleMounted} />
    </Suspense>
  );
}

import {
  SiReact,
  SiNextdotjs,
  SiTypescript,
  SiTailwindcss,
  SiPython,
  SiTensorflow,
  SiFlutter,
  SiFastapi,
  SiFirebase,
  SiFigma,
  SiGithub,
  SiOpencv,
} from 'react-icons/si';
import { VscCode } from 'react-icons/vsc';

const techLogos = [
  { node: <SiReact className="text-gray-400 hover:text-[#61dafb] transition-colors duration-300" />, title: "React", href: "https://react.dev" },
  { node: <SiNextdotjs className="text-gray-400 hover:text-white transition-colors duration-300" />, title: "Next.js", href: "https://nextjs.org" },
  { node: <SiTypescript className="text-gray-400 hover:text-[#3178c6] transition-colors duration-300" />, title: "TypeScript", href: "https://www.typescriptlang.org" },
  { node: <SiTailwindcss className="text-gray-400 hover:text-[#38bdf8] transition-colors duration-300" />, title: "Tailwind CSS", href: "https://tailwindcss.com" },
  { node: <SiPython className="text-gray-400 hover:text-[#3776ab] transition-colors duration-300" />, title: "Python", href: "https://www.python.org" },
  { node: <SiTensorflow className="text-gray-400 hover:text-[#ff6f00] transition-colors duration-300" />, title: "TensorFlow", href: "https://www.tensorflow.org" },
  { node: <SiFlutter className="text-gray-400 hover:text-[#02569b] transition-colors duration-300" />, title: "Flutter", href: "https://flutter.dev" },
  { node: <SiFastapi className="text-gray-400 hover:text-[#009688] transition-colors duration-300" />, title: "FastAPI", href: "https://fastapi.tiangolo.com" },
  { node: <SiFirebase className="text-gray-400 hover:text-[#ffca28] transition-colors duration-300" />, title: "Firebase", href: "https://firebase.google.com" },
  { node: <SiFigma className="text-gray-400 hover:text-[#f24e1e] transition-colors duration-300" />, title: "Figma", href: "https://www.figma.com" },
  { node: <VscCode className="text-gray-400 hover:text-[#007acc] transition-colors duration-300" />, title: "VS Code", href: "https://code.visualstudio.com" },
  { node: <SiGithub className="text-gray-400 hover:text-white transition-colors duration-300" />, title: "GitHub", href: "https://github.com" },
  { node: <SiOpencv className="text-gray-400 hover:text-[#5c3ee8] transition-colors duration-300" />, title: "OpenCV", href: "https://opencv.org" },
];

function PortfolioExperience() {
  const { projects, loading: projectsLoading } = usePortfolio();
  const location = useLocation();
  const navigate = useNavigate();
  const navigationType = useNavigationType();
  const { projectSlug } = useParams<{ projectSlug?: string }>();

  const normalizedPath = normalizePath(location.pathname);
  const currentSectionRoute = ROUTE_BY_PATH[normalizedPath];
  const initialMountRef = useRef(true);
  const initialRoute = ROUTE_BY_PATH[normalizedPath];
  const isInitialDeepSection = Boolean(initialRoute && initialRoute.mountOrder > 0);
  const isInitialProject = isProjectDetailPath(normalizedPath);

  const [showPreloader, setShowPreloader] = useState(
    () => normalizedPath === '/'
  );
  const [startHeroAnim, setStartHeroAnim] = useState(
    () => normalizedPath !== '/'
  );
  const [pendingProject, setPendingProject] = useState<Project | null>(null);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [transitionDirection, setTransitionDirection] = useState<'enter' | 'exit'>('enter');
  const [maxForceMountOrder, setMaxForceMountOrder] = useState<number>(() =>
    initialRoute ? initialRoute.mountOrder : 0
  );
  const [isRestoringScroll, setIsRestoringScroll] = useState<boolean>(
    () => isInitialDeepSection && !isInitialProject
  );
  const [projectsExpanded, setProjectsExpanded] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    try {
      return window.sessionStorage.getItem(PROJECTS_EXPANDED_STORAGE_KEY) === 'true';
    } catch {
      return false;
    }
  });

  // Resolve active project directly from route param
  const routeProject = useMemo(() => {
    if (!projectSlug) return null;
    return projects.find((p) => p.slug === projectSlug) ?? null;
  }, [projects, projectSlug]);

  // Ref mirrors — keeps GSAP callbacks and route effects synchronized
  const pendingProjectRef = useRef<Project | null>(null);
  const transitionDirRef = useRef<'enter' | 'exit'>('enter');
  const isTransitioningRef = useRef(false);
  isTransitioningRef.current = isTransitioning;
  const savedHomeScrollYRef = useRef<number | null>(null);
  const returnPathRef = useRef<string>('/projects');
  const mountedSectionIdsRef = useRef<Set<string>>(new Set(['hero']));
  const restoreRunIdRef = useRef(0);
  const prevPathRef = useRef<string>(normalizedPath);
  const scrollSpyPausedUntilRef = useRef<number>(
    isInitialDeepSection ? Date.now() + 2000 : 0
  );

  // Trigger preload for deep-linked initial sections immediately on mount
  useEffect(() => {
    if (initialRoute && initialRoute.mountOrder > 0) {
      preloadSectionsUpTo(initialRoute.mountOrder);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSectionMounted = useCallback((id?: string) => {
    if (id) {
      mountedSectionIdsRef.current.add(id);
    }
  }, []);

  // Initialize Lenis Smooth Scrolling (runs once) with proper rAF cleanup
  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: 'vertical',
      gestureOrientation: 'vertical',
      smoothWheel: true,
    });

    (window as any).lenis = lenis;
    if (normalizedPath === '/') {
      lenis.stop(); // Stopped until greeting preloader finishes on Home
    } else {
      lenis.start();
    }

    let rafId = 0;
    function raf(time: number) {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    }

    rafId = requestAnimationFrame(raf);

    if ('scrollRestoration' in history) {
      history.scrollRestoration = 'manual';
    }

    if (normalizedPath === '/') {
      window.scrollTo(0, 0);
      lenis.scrollTo(0, { immediate: true });
    }

    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
      (window as any).lenis = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Warm the immediate next section (`About`) only after Hero entrance settles on `/`
  useEffect(() => {
    if (!startHeroAnim) return;
    let idleId: number | undefined;
    const win = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    const timer = window.setTimeout(() => {
      if (typeof win.requestIdleCallback === 'function') {
        idleId = win.requestIdleCallback(() => {
          void loadAbout();
        }, { timeout: 1500 });
      } else {
        void loadAbout();
      }
    }, 1500);

    return () => {
      window.clearTimeout(timer);
      if (idleId !== undefined) win.cancelIdleCallback?.(idleId);
    };
  }, [startHeroAnim]);

  const applyImmediateScroll = useCallback((targetY: number) => {
    const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
    const clampedY = Math.max(0, Math.min(Math.round(targetY), maxScroll));
    window.scrollTo({ top: clampedY, behavior: 'instant' });
    const lenis = (window as any).lenis;
    if (lenis) {
      lenis.resize?.();
      lenis.scrollTo(clampedY, { immediate: true, force: true });
    }
    return clampedY;
  }, []);

  /**
   * Waits until sections `1..requiredOrder` have finished lazy-mounting into the DOM,
   * then positions the viewport accurately at `preferredY` or `targetSectionId`.
   */
  const waitAndScrollToTarget = useCallback(
    (
      targetSectionId: string,
      requiredOrder: number,
      options: { immediate: boolean; preferredY?: number | null }
    ): Promise<void> => {
      const runId = ++restoreRunIdRef.current;
      if (requiredOrder > 0) {
        setMaxForceMountOrder((prev) => Math.max(prev, requiredOrder));
        preloadSectionsUpTo(requiredOrder);
      }

      const requiredIds = SECTION_ROUTES.filter(
        (r) => r.mountOrder > 0 && r.mountOrder <= requiredOrder
      ).map((r) => r.sectionId);

      return new Promise((resolve) => {
        let frames = 0;

        const checkMounted = () => {
          if (restoreRunIdRef.current !== runId) {
            resolve();
            return;
          }

          const allReady = requiredIds.every((sid) => mountedSectionIdsRef.current.has(sid));
          const targetEl = document.getElementById(targetSectionId);
          const isProjectsReady =
            requiredOrder < 3 || Boolean(document.querySelector('[data-projects-mounted="true"]'));
          frames += 1;

          if ((!allReady || !targetEl || !isProjectsReady) && frames < 120) {
            requestAnimationFrame(checkMounted);
            return;
          }

          requestAnimationFrame(() => {
            if (restoreRunIdRef.current !== runId) {
              resolve();
              return;
            }

            const el = document.getElementById(targetSectionId);
            const fallbackY =
              targetSectionId === 'hero'
                ? 0
                : el
                  ? Math.max(0, Math.round(el.getBoundingClientRect().top + window.scrollY))
                  : 0;
            const targetY =
              typeof options.preferredY === 'number' && Number.isFinite(options.preferredY)
                ? options.preferredY
                : fallbackY;

            scrollSpyPausedUntilRef.current = Date.now() + (options.immediate ? 900 : 1500);

            if (options.immediate) {
              const appliedY = applyImmediateScroll(targetY);
              requestAnimationFrame(() => {
                if (restoreRunIdRef.current === runId && Math.abs(window.scrollY - appliedY) > 2) {
                  applyImmediateScroll(targetY);
                }
                resolve();
              });
            } else {
              const lenis = (window as any).lenis;
              if (lenis) {
                lenis.resize?.();
                lenis.start();
                if (targetSectionId === 'hero') {
                  lenis.scrollTo(0, { duration: 1.1 });
                } else if (el) {
                  lenis.scrollTo(el, { duration: 1.1 });
                } else {
                  lenis.scrollTo(targetY, { duration: 1.1 });
                }
              } else if (el) {
                el.scrollIntoView({ behavior: 'smooth' });
              }
              resolve();
            }
          });
        };

        requestAnimationFrame(checkMounted);
      });
    },
    [applyImmediateScroll]
  );

  // Centralized SPA section navigation (updates URL via React Router without full reload)
  const navigateToSection = useCallback(
    (targetPathOrHash: string) => {
      const targetPath = normalizeSectionPath(targetPathOrHash);
      const targetRoute = ROUTE_BY_PATH[targetPath] ?? ROUTE_BY_PATH['/'];

      if (targetRoute.mountOrder > 0) {
        setMaxForceMountOrder((prev) => Math.max(prev, targetRoute.mountOrder));
        preloadSectionsUpTo(targetRoute.mountOrder);
      }

      scrollSpyPausedUntilRef.current = Date.now() + 1600;

      if (normalizePath(location.pathname) !== targetRoute.path) {
        navigate(targetRoute.path, {
          state: {
            navType: 'section-click',
            sectionId: targetRoute.sectionId,
            ts: Date.now(),
          },
        });
      } else {
        void waitAndScrollToTarget(targetRoute.sectionId, targetRoute.mountOrder, {
          immediate: false,
        });
      }
    },
    [location.pathname, navigate, waitAndScrollToTarget]
  );

  // Sync route changes (initial deep links, section clicks, and browser Back/Forward POP)
  useEffect(() => {
    const prevPath = prevPathRef.current;
    prevPathRef.current = normalizedPath;

    const locState = (location.state ?? null) as Record<string, unknown> | null;
    const isInitialRun = initialMountRef.current;
    initialMountRef.current = false;

    if (isProjectDetailPath(normalizedPath)) {
      return;
    }

    const targetRoute = ROUTE_BY_PATH[normalizedPath];
    if (!targetRoute) return;

    // 1) Initial direct load or browser refresh on a non-root section route
    if (isInitialRun) {
      if (targetRoute.mountOrder > 0) {
        setIsRestoringScroll(true);
        void waitAndScrollToTarget(targetRoute.sectionId, targetRoute.mountOrder, {
          immediate: true,
        }).then(() => {
          document.body.style.overflow = '';
          (window as any).lenis?.start();
          setIsRestoringScroll(false);
        });
      }
      return;
    }

    // Ignore URL updates emitted passively by scroll-spy
    if (locState?.navType === 'scroll-spy') {
      return;
    }

    // 2) Returning from project detail page via Custom Back transition curtain
    if (locState?.navType === 'project-return') {
      return;
    }

    // 3) Returning from project detail page via Browser Back (POP)
    const cameFromProject = isProjectDetailPath(prevPath);
    if (navigationType === 'POP' && cameFromProject) {
      if (typeof locState?.projectsExpanded === 'boolean') {
        setProjectsExpanded(locState.projectsExpanded);
      }

      let restoreY: number | null =
        typeof locState?.homeScrollY === 'number'
          ? locState.homeScrollY
          : typeof locState?.returnScrollY === 'number'
            ? locState.returnScrollY
            : savedHomeScrollYRef.current;
      if (restoreY === null) {
        try {
          const raw = window.sessionStorage.getItem(HOME_SCROLL_STORAGE_KEY);
          if (raw !== null && Number.isFinite(Number(raw))) restoreY = Number(raw);
        } catch {
          // Ignore storage restrictions
        }
      }

      setIsTransitioning(false);
      setPendingProject(null);
      pendingProjectRef.current = null;
      setIsRestoringScroll(true);

      const requiredOrder = Math.max(targetRoute.mountOrder, 3);
      void waitAndScrollToTarget('projects', requiredOrder, {
        immediate: true,
        preferredY: restoreY,
      }).then(() => {
        document.body.style.overflow = '';
        (window as any).lenis?.start();
        setIsRestoringScroll(false);
      });
      return;
    }

    // 4) Browser Back/Forward (POP) between section routes -> jump directly without flashing Hero
    if (navigationType === 'POP') {
      const savedY = typeof locState?.homeScrollY === 'number' ? locState.homeScrollY : null;
      setIsRestoringScroll(true);
      void waitAndScrollToTarget(targetRoute.sectionId, targetRoute.mountOrder, {
        immediate: true,
        preferredY: savedY,
      }).then(() => {
        document.body.style.overflow = '';
        (window as any).lenis?.start();
        setIsRestoringScroll(false);
      });
      return;
    }

    // 5) Explicit user navigation click -> smooth Lenis scroll to target section
    if (locState?.navType === 'section-click') {
      void waitAndScrollToTarget(targetRoute.sectionId, targetRoute.mountOrder, {
        immediate: false,
      });
    }
  }, [
    normalizedPath,
    location.key,
    location.state,
    navigationType,
    waitAndScrollToTarget,
  ]);

  // Passive scroll-spy: keeps the URL synced to the active section in view without pushing history
  useEffect(() => {
    if (routeProject || isTransitioning || isRestoringScroll || showPreloader) return;

    let rafPending = false;
    const sectionOrder = SECTION_ROUTES.map((r) => r.sectionId);

    const updateActiveRouteFromScroll = () => {
      rafPending = false;
      if (
        Date.now() < scrollSpyPausedUntilRef.current ||
        isTransitioningRef.current ||
        isProjectDetailPath(window.location.pathname)
      ) {
        return;
      }

      const lenis = (window as any).lenis;
      if (lenis?.isScrolling) return;

      const anchorY = window.innerHeight * 0.35;
      let activeId = 'hero';

      for (const sid of sectionOrder) {
        const el = document.getElementById(sid);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= anchorY && rect.bottom > 80) {
          activeId = sid;
        }
      }

      const matchedRoute = ROUTE_BY_SECTION_ID[activeId];
      if (!matchedRoute) return;

      const currentNormalized = normalizePath(window.location.pathname);
      if (currentNormalized !== matchedRoute.path) {
        navigate(matchedRoute.path, {
          replace: true,
          state: { navType: 'scroll-spy' },
        });
      }
    };

    const handleScroll = () => {
      if (!rafPending) {
        rafPending = true;
        requestAnimationFrame(updateActiveRouteFromScroll);
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [routeProject, isTransitioning, isRestoringScroll, showPreloader, navigate]);

  // When the greeting preloader finishes, start Lenis on Home
  const handlePreloaderComplete = useCallback(() => {
    requestAnimationFrame(() => {
      setShowPreloader(false);
      const lenis = (window as any).lenis;
      if (lenis) {
        lenis.start();
        if (normalizePath(window.location.pathname) === '/') {
          lenis.scrollTo(0, { immediate: true });
        }
      }
      if (normalizePath(window.location.pathname) === '/') {
        window.scrollTo(0, 0);
      }
    });
  }, []);

  const navigateToProject = useCallback(
    (project: Project) => {
      const lenis = (window as any).lenis;
      const currentY = Math.round(window.scrollY || lenis?.scroll || 0);
      savedHomeScrollYRef.current = currentY;
      const originPath = normalizePath(location.pathname);
      returnPathRef.current = originPath === '/' ? '/projects' : originPath;

      try {
        window.sessionStorage.setItem(HOME_SCROLL_STORAGE_KEY, String(currentY));
        window.sessionStorage.setItem(PROJECTS_EXPANDED_STORAGE_KEY, String(projectsExpanded));
      } catch {
        // Ignore storage restrictions
      }

      // Stamp current history entry with exact scroll + drawer state so Browser Back restores cleanly
      if (!isProjectDetailPath(originPath)) {
        window.history.replaceState(
          {
            ...(window.history.state || {}),
            homeScrollY: currentY,
            projectsExpanded,
          },
          '',
          location.pathname
        );
      }

      void loadProjectDetail();
      pendingProjectRef.current = project;
      transitionDirRef.current = 'enter';
      setPendingProject(project);
      setTransitionDirection('enter');
      setIsTransitioning(true);
    },
    [location.pathname, projectsExpanded]
  );

  const navigateToHome = useCallback(() => {
    preloadSectionsUpTo(3);
    transitionDirRef.current = 'exit';
    setTransitionDirection('exit');
    setIsTransitioning(true);
  }, []);

  const handleTransitionHalfway = useCallback(async () => {
    const dir = transitionDirRef.current;

    if (dir === 'enter' && pendingProjectRef.current) {
      const proj = pendingProjectRef.current;
      navigate(`/project/${proj.slug}`, {
        state: {
          slug: proj.slug,
          returnPath: returnPathRef.current,
          returnScrollY: savedHomeScrollYRef.current,
          projectsExpanded,
        },
      });
    } else if (dir === 'exit') {
      let restoreY = savedHomeScrollYRef.current;
      if (restoreY === null) {
        const locState = (location.state ?? null) as Record<string, unknown> | null;
        if (typeof locState?.returnScrollY === 'number') {
          restoreY = locState.returnScrollY;
        } else {
          try {
            const raw = window.sessionStorage.getItem(HOME_SCROLL_STORAGE_KEY);
            if (raw !== null && Number.isFinite(Number(raw))) restoreY = Number(raw);
          } catch {
            // Ignore storage restrictions
          }
        }
      }

      const targetReturnPath =
        typeof (location.state as Record<string, unknown> | null)?.returnPath === 'string'
          ? String((location.state as Record<string, unknown>).returnPath)
          : returnPathRef.current || '/projects';

      setMaxForceMountOrder((prev) => Math.max(prev, 3));
      navigate(targetReturnPath, {
        state: {
          navType: 'project-return',
          homeScrollY: restoreY,
          projectsExpanded,
        },
      });

      // Hold the transition curtain until #projects mounts and scroll position lands
      await waitAndScrollToTarget('projects', 3, {
        immediate: true,
        preferredY: restoreY,
      });
    }
  }, [location.state, navigate, projectsExpanded, waitAndScrollToTarget]);

  const handleTransitionComplete = useCallback(() => {
    setIsTransitioning(false);
    setPendingProject(null);
    pendingProjectRef.current = null;
    document.body.style.overflow = '';
    const lenis = (window as any).lenis;
    if (lenis) {
      lenis.start();
    }
  }, []);

  const menuItems = useMemo(
    () => [
      { label: 'Home', ariaLabel: 'Navigate to Home', link: '/' },
      { label: 'About', ariaLabel: 'Navigate to About', link: '/about' },
      { label: 'Skills', ariaLabel: 'Navigate to Tech Stack', link: '/tech-stack' },
      { label: 'Achievements', ariaLabel: 'Navigate to Achievements', link: '/achievements' },
    ],
    []
  );

  const socialItems = useMemo(
    () => [
      { label: 'Twitter', link: 'https://x.com/aryankhandare' },
      { label: 'GitHub', link: 'https://github.com/aryankhandare' },
      {
        label: 'LinkedIn',
        link: 'https://www.linkedin.com/in/aryan-khandare?utm_source=share_via&utm_content=profile&utm_medium=member_android',
      },
    ],
    []
  );

  // Invalid project slug check (after data loads, show styled 404 rather than silently dropping to Home)
  if (projectSlug && !routeProject && !projectsLoading) {
    return (
      <Suspense fallback={<div className="min-h-screen bg-bg-dark" />}>
        <NotFound />
      </Suspense>
    );
  }

  const metaTitle = routeProject
    ? `${routeProject.title} — Case Study | Aryan Khandare`
    : currentSectionRoute?.title || 'aryankhandare.dev — Aryan Khandare';
  const metaDescription = routeProject
    ? routeProject.subtitle
    : currentSectionRoute?.description ||
      'Futuristic AI developer portfolio of Aryan Khandare. Designing AI-powered products, deep learning systems, and premium full stack experiences.';

  return (
    <NavigationProvider navigateToSection={navigateToSection}>
      <RouteMeta
        title={metaTitle}
        description={metaDescription}
        canonicalPath={normalizedPath}
      />

      <div className="bg-bg-dark text-white select-none relative overflow-x-hidden min-h-screen">
        {/* Multilingual Greeting Preloader (runs on root landing route) */}
        {showPreloader && (
          <Preloader
            onComplete={handlePreloaderComplete}
            onExitStart={() => {
              setTimeout(() => setStartHeroAnim(true), 600);
            }}
          />
        )}

        {/* Fullscreen Animated Transition Preloader */}
        {isTransitioning && (
          <Suspense fallback={null}>
            <ProjectTransitionPreloader
              projectName={pendingProject?.title || routeProject?.title || ''}
              direction={transitionDirection}
              onTransitionHalfway={handleTransitionHalfway}
              onTransitionComplete={handleTransitionComplete}
            />
          </Suspense>
        )}

        {projectSlug ? (
          routeProject ? (
            <Suspense fallback={<div className="min-h-screen bg-[#050505]" />}>
              <ProjectDetail project={routeProject} onClose={navigateToHome} />
            </Suspense>
          ) : (
            <div className="min-h-screen bg-[#050505]" />
          )
        ) : (
          <div style={isRestoringScroll ? { visibility: 'hidden' } : undefined}>
            {/* Floating Staggered Side Menu */}
            <StaggeredMenu
              position="right"
              items={menuItems}
              socialItems={socialItems}
              displaySocials
              displayItemNumbering={true}
              menuButtonColor="#ffffff"
              openMenuButtonColor="#000000"
              changeMenuColorOnOpen={true}
              colors={['#161b19', '#4c1d95', '#a855f7']}
              accentColor="#a855f7"
              isFixed={true}
            />

            {/* Page Sections */}
            <Hero startAnimation={startHeroAnim} />

            <LazySection
              id="about"
              rootMargin="-5px 0px"
              forceMount={maxForceMountOrder >= 1}
              onSectionMounted={handleSectionMounted}
              fallbackClassName="min-h-screen bg-bg-dark"
            >
              <About />
            </LazySection>

            {/* Logo Loop moving Right */}
            <div className="py-8 bg-[#050505] border-y border-white/5 relative overflow-hidden z-20">
              <LogoLoop
                logos={techLogos}
                speed={60}
                direction="right"
                logoHeight={50}
                gap={80}
                hoverSpeed={0}
                scaleOnHover
                fadeOut
                fadeOutColor="#050505"
                ariaLabel="Technology partners right"
              />
            </div>

            <LazySection
              id="skills"
              rootMargin="1000px 0px"
              forceMount={maxForceMountOrder >= 2}
              onSectionMounted={handleSectionMounted}
              fallbackClassName="min-h-[600px] bg-[#0b080c]"
            >
              <Skills />
            </LazySection>

            {/* Logo Loop moving Left */}
            <div className="py-8 bg-[#050505] border-y border-white/5 relative overflow-hidden z-20">
              <LogoLoop
                logos={techLogos}
                speed={60}
                direction="left"
                logoHeight={50}
                gap={80}
                hoverSpeed={0}
                scaleOnHover
                fadeOut
                fadeOutColor="#050505"
                ariaLabel="Technology partners left"
              />
            </div>

            <LazySection
              id="projects"
              rootMargin="1500px 0px"
              forceMount={maxForceMountOrder >= 3}
              onSectionMounted={handleSectionMounted}
              fallbackClassName="min-h-screen bg-[#030303]"
            >
              <Projects
                onSelectProject={navigateToProject}
                expanded={projectsExpanded}
                onExpandedChange={setProjectsExpanded}
              />
            </LazySection>

            <LazySection
              id="experience"
              rootMargin="1100px 0px"
              forceMount={maxForceMountOrder >= 4}
              onSectionMounted={handleSectionMounted}
              fallbackClassName="min-h-screen bg-bg-dark"
            >
              <Experience />
            </LazySection>

            <LazySection
              rootMargin="1100px 0px"
              forceMount={maxForceMountOrder >= 5}
              fallbackClassName="h-[1px]"
            >
              <DoubleRibbonMarquee />
            </LazySection>

            <LazySection
              id="achievements"
              rootMargin="1100px 0px"
              forceMount={maxForceMountOrder >= 5}
              onSectionMounted={handleSectionMounted}
              fallbackClassName="min-h-screen bg-[#060608]"
            >
              <Achievements />
            </LazySection>

            <LazySection
              id="coding-stats"
              rootMargin="1100px 0px"
              forceMount={maxForceMountOrder >= 6}
              onSectionMounted={handleSectionMounted}
              fallbackClassName="min-h-[650px] bg-bg-dark"
            >
              <CodingStats />
            </LazySection>

            <LazySection
              id="currently-building"
              rootMargin="1100px 0px"
              forceMount={maxForceMountOrder >= 7}
              onSectionMounted={handleSectionMounted}
              fallbackClassName="min-h-[500px] bg-bg-dark"
            >
              <CurrentlyBuilding />
            </LazySection>

            <LazySection
              id="identity-card"
              rootMargin="1600px 0px"
              forceMount={maxForceMountOrder >= 8}
              onSectionMounted={handleSectionMounted}
              fallbackClassName="h-screen bg-[#000000]"
            >
              <IdentityCard />
            </LazySection>

            <LazySection
              id="contact"
              rootMargin="1400px 0px"
              forceMount={maxForceMountOrder >= 9}
              onSectionMounted={handleSectionMounted}
              fallbackClassName="min-h-screen bg-bg-dark"
            >
              <Contact />
            </LazySection>

            <LazySection
              tag="footer"
              rootMargin="1200px 0px"
              forceMount={maxForceMountOrder >= 9}
              fallbackClassName="min-h-[300px] bg-bg-dark"
            >
              <Footer />
            </LazySection>
          </div>
        )}
      </div>
    </NavigationProvider>
  );
}

function AdminRouteView() {
  return (
    <>
      <RouteMeta
        title="Admin Dashboard — Aryan Khandare"
        description="Portfolio content management dashboard."
        canonicalPath="/admin"
        noIndex
      />
      <Suspense fallback={<div className="min-h-screen bg-[#070709]" />}>
        <AdminDashboard />
      </Suspense>
    </>
  );
}

function App() {
  const portfolioShell = <PortfolioExperience />;

  return (
    <PortfolioProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/admin" element={<AdminRouteView />} />
          {SECTION_ROUTES.map((route) => (
            <Route key={route.path} path={route.path} element={portfolioShell} />
          ))}
          <Route path="/skills" element={<Navigate to="/tech-stack" replace />} />
          <Route path="/project/:projectSlug" element={portfolioShell} />
          <Route path="/projects/:projectSlug" element={portfolioShell} />
          <Route
            path="*"
            element={
              <Suspense fallback={<div className="min-h-screen bg-bg-dark" />}>
                <NotFound />
              </Suspense>
            }
          />
        </Routes>
      </BrowserRouter>
    </PortfolioProvider>
  );
}

export default App;
