import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../api';

export interface Property {
  id: string;
  name: string;
  address: string | null;
  bedrooms: number | null;
  bathrooms: number | null;
  max_guests: number | null;
  property_type: string | null;
  market_segment: string | null;
  preferred_color_profile: string;
  preferred_enhancement_strength: number;
  created_at: string;
}

export interface CreatePropertyInput {
  name: string;
  address?: string;
  bedrooms?: number;
  bathrooms?: number;
  max_guests?: number;
  property_type?: string;
  market_segment?: string;
}

export function useProperties() {
  return useQuery<Property[]>({
    queryKey: ['properties'],
    queryFn: async () => {
      const { data } = await api.get<Property[]>('/properties');
      return data;
    },
    staleTime: 5 * 60 * 1000,
  });
}

export function useProperty(id: string) {
  return useQuery<Property>({
    queryKey: ['properties', id],
    queryFn: async () => {
      const { data } = await api.get<Property>(`/properties/${id}`);
      return data;
    },
    enabled: !!id,
    staleTime: 5 * 60 * 1000,
  });
}

export function useCreateProperty() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: CreatePropertyInput): Promise<Property> => {
      const { data } = await api.post<Property>('/properties', input);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['properties'] });
    },
  });
}
