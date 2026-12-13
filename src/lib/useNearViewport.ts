import { useEffect, useState } from 'react';
import type { RefObject } from 'react';

interface ViewportState {
  /** Latches true once element comes within `rootMargin` of the viewport (avoids unmount Context Lost) */
  isNear: boolean;
  /** True while element intersects the viewport (controls animation loop pause) */
  isVisible: boolean;
}

/**
 * Lazy-mounts WebGL canvases when approaching the viewport (latching once mounted so R3F
 * doesn't call `forceContextLoss()` on scroll-away) and pauses render loops while offscreen.
 */
export function useViewportPresence(
  ref: RefObject<HTMLElement | null>,
  rootMargin = '500px 0px'
): ViewportState {
  const [isNear, setIsNear] = useState(false);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    if (typeof IntersectionObserver === 'undefined') {
      setIsNear(true);
      setIsVisible(true);
      return;
    }

    const nearObserver = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsNear(true);
          nearObserver.disconnect();
        }
      },
      { rootMargin, threshold: 0 }
    );

    const visibleObserver = new IntersectionObserver(
      ([entry]) => setIsVisible(entry.isIntersecting),
      { threshold: 0.01 }
    );

    nearObserver.observe(el);
    visibleObserver.observe(el);

    return () => {
      nearObserver.disconnect();
      visibleObserver.disconnect();
    };
  }, [ref, rootMargin]);

  return { isNear, isVisible };
}
