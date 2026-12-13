export type SourceType = 'youtube' | 'tiktok' | 'facebook' | 'web';

export interface MetadataResponse {
  url: string;
  title: string | null;
  thumbnailUrl: string | null;
  source: SourceType;
}

export interface ErrorResponse {
  message: string;
}
