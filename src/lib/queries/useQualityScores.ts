import { useQuery } from '@tanstack/react-query';
import api from '../api';

export interface QualityScore {
  id: string;
  photo_id: string;
  stage: string;
  scored_at: string;
  composition_score: number | null;
  lighting_score: number | null;
  color_balance_score: number | null;
  sharpness_score: number | null;
  perspective_score: number | null;
  dynamic_range_score: number | null;
  overall_score: number | null;
  percentile_in_market: number | null;
  improvement_from_original: number | null;
}

export function useQualityScore(photoId: string) {
  return useQuery<QualityScore[]>({
    queryKey: ['quality', photoId],
    queryFn: async () => {
      const { data } = await api.get<QualityScore[]>(`/quality/${photoId}`);
      return data;
    },
    enabled: !!photoId,
    staleTime: 5 * 60 * 1000,
  });
}

export function usePropertyQualityTrend(propertyId: string) {
  return useQuery<{ date: string; avg_score: number; photo_count: number }[]>({
    queryKey: ['quality', 'trend', propertyId],
    queryFn: async () => {
      const { data } = await api.get(`/quality/trend/${propertyId}`);
      return data;
    },
    enabled: !!propertyId,
    staleTime: 10 * 60 * 1000,
  });
}
