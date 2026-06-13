export type Category = 'Anime' | 'Movie' | 'OVA';

export const CATEGORIES: Category[] = ['Anime', 'Movie', 'OVA'];

export const MIN_SCORE = 1;
export const MAX_SCORE = 10;

export const STATUSES = ['Finished', 'Ongoing', 'Announced', 'Cancelled', 'Unknown'] as const;

export type Status = (typeof STATUSES)[number];

export interface MediaEntry {
  id: number;
  category: Category;
  title: string;
  listYear: number;
  entryDate: string;
  score: number;
  description: string;
  imageUrl: string;
  overallNumber: number;
  yearNumber: number;
  episodes: number | null;
  seasons: number | null;
  status: Status | null;
  continuationNote: string | null;
}

export type MediaEntryRequest = Omit<MediaEntry, 'id' | 'overallNumber' | 'yearNumber'>;

export function statusSlug(status: Status): string {
  return status.toLowerCase();
}

export function coverUrl(imageUrl: string): string {
  if (!imageUrl) return 'favicon.ico';
  if (/^https?:\/\//i.test(imageUrl)) {
    return `/api/image?url=${encodeURIComponent(imageUrl)}`;
  }
  return imageUrl;
}
