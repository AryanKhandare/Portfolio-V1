import { useEffect } from 'react';

interface RouteMetaProps {
  title: string;
  description: string;
  canonicalPath: string;
  noIndex?: boolean;
}

function upsertMetaTag(attrName: 'name' | 'property', attrValue: string, content: string) {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attrName}="${attrValue}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attrName, attrValue);
    document.head.appendChild(el);
  }
  if (el.content !== content) {
    el.content = content;
  }
}

function upsertCanonical(href: string) {
  let el = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!el) {
    el = document.createElement('link');
    el.rel = 'canonical';
    document.head.appendChild(el);
  }
  if (el.href !== href) {
    el.href = href;
  }
}

function removeMetaTag(attrName: 'name' | 'property', attrValue: string) {
  const el = document.head.querySelector(`meta[${attrName}="${attrValue}"]`);
  if (el) el.remove();
}

export function RouteMeta({ title, description, canonicalPath, noIndex = false }: RouteMetaProps) {
  useEffect(() => {
    if (document.title !== title) {
      document.title = title;
    }

    const configuredSiteUrl = (import.meta.env.VITE_SITE_URL as string | undefined)?.trim();
    const baseUrl = (
      configuredSiteUrl ||
      (typeof window !== 'undefined' ? window.location.origin : '')
    ).replace(/\/+$/, '');
    const normalizedPath = canonicalPath === '/' ? '/' : canonicalPath.replace(/\/+$/, '');
    const canonicalUrl = baseUrl ? `${baseUrl}${normalizedPath}` : normalizedPath;

    upsertMetaTag('name', 'description', description);
    upsertMetaTag('property', 'og:title', title);
    upsertMetaTag('property', 'og:description', description);
    upsertMetaTag('property', 'og:url', canonicalUrl);
    upsertMetaTag('property', 'twitter:title', title);
    upsertMetaTag('property', 'twitter:description', description);
    upsertCanonical(canonicalUrl);

    if (noIndex) {
      upsertMetaTag('name', 'robots', 'noindex, nofollow');
    } else {
      removeMetaTag('name', 'robots');
    }
  }, [title, description, canonicalPath, noIndex]);

  return null;
}
