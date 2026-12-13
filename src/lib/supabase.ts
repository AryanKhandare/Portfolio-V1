import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

export const ADMIN_EMAIL_LOCK = (import.meta.env.VITE_ADMIN_EMAIL as string | undefined)?.trim().toLowerCase() || '';

export const isSupabaseConfigured = Boolean(
  supabaseUrl &&
  supabaseAnonKey &&
  !supabaseUrl.includes('your-project-id') &&
  !supabaseAnonKey.includes('your-supabase-anon-key')
);

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(supabaseUrl!, supabaseAnonKey!, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
      },
    })
  : null;

export const STORAGE_BUCKET = 'portfolio-assets';

const ONE_YEAR_CACHE = '31536000';

/**
 * Returns true if the URL points to a local static/bundled asset rather than an external/CDN resource.
 */
export function isLocalAssetUrl(url: string | undefined): url is string {
  if (!url) return false;
  return !/^https?:\/\//i.test(url) && !url.startsWith('data:') && !url.startsWith('blob:');
}

/**
 * Uploads a CV PDF, project screenshot, video, or image asset to Supabase Storage and returns its public CDN URL.
 */
export async function uploadPortfolioAsset(
  file: File,
  folder: 'cv' | 'projects' | 'certifications' | 'achievements'
): Promise<string> {
  if (!supabase) {
    throw new Error('Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to .env.local.');
  }

  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
  const path = `${folder}/${Date.now()}_${safeName}`;

  const { error: uploadError } = await supabase.storage
    .from(STORAGE_BUCKET)
    .upload(path, file, { upsert: true, cacheControl: ONE_YEAR_CACHE });

  if (uploadError) {
    throw uploadError;
  }

  const { data } = supabase.storage.from(STORAGE_BUCKET).getPublicUrl(path);
  return data.publicUrl;
}

/**
 * Fetches a local/bundled asset URL and uploads it into Supabase Storage, returning its permanent public CDN URL.
 */
export async function uploadLocalAssetUrlToStorage(
  assetUrl: string,
  folder: 'cv' | 'projects' | 'certifications' | 'achievements',
  fileNameHint?: string
): Promise<string> {
  if (!isLocalAssetUrl(assetUrl)) return assetUrl;

  const response = await fetch(assetUrl);
  if (!response.ok) {
    throw new Error(`Failed to read local asset "${assetUrl}" (${response.status})`);
  }

  const blob = await response.blob();
  const rawName = fileNameHint || assetUrl.split('/').pop()?.split('?')[0] || 'asset';
  const hasExtension = /\.[a-z0-9]{2,5}$/i.test(rawName);
  const extFromMime = blob.type.split('/')[1]?.replace(/[^a-z0-9]/gi, '') || 'bin';
  const fileName = hasExtension ? rawName : `${rawName}.${extFromMime}`;
  const file = new File([blob], fileName, { type: blob.type || 'application/octet-stream' });

  return uploadPortfolioAsset(file, folder);
}
