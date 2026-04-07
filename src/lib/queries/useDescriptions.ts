import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../api';

export interface ListingDescription {
  id: string;
  property_id: string;
  generated_at: string;
  title_suggestion: string | null;
  description_text: string;
  highlights: Record<string, string> | null;
  amenities_detected: string[] | null;
  style_tags: string[] | null;
  target_audience: string | null;
  version: number;
  is_active: boolean;
}

export function useDescriptions(propertyId: string) {
  return useQuery<ListingDescription[]>({
    queryKey: ['descriptions', propertyId],
    queryFn: async () => (await api.get<ListingDescription[]>(`/descriptions/${propertyId}`)).data,
    enabled: !!propertyId,
  });
}

export function useGenerateDescription(propertyId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (): Promise<ListingDescription> => {
      const { data } = await api.post<ListingDescription>(
        `/descriptions/generate/${propertyId}`,
        {},
      );
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['descriptions', propertyId] });
    },
  });
}
