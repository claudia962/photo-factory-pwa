import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../api';

export interface ABTest {
  id: string;
  property_id: string;
  test_name: string | null;
  status: 'active' | 'completed' | 'cancelled';
  created_at: string;
  completed_at: string | null;
  variant_a_photo_id: string;
  variant_b_photo_id: string;
  variant_c_photo_id: string | null;
  test_variable: string | null;
  variant_a_impressions: number;
  variant_a_clicks: number;
  variant_a_ctr: number | null;
  variant_a_bookings: number;
  variant_b_impressions: number;
  variant_b_clicks: number;
  variant_b_ctr: number | null;
  variant_b_bookings: number;
  winner: string | null;
  confidence_level: number | null;
  sample_size_target: number;
}

export function useABTests(propertyId?: string) {
  return useQuery<ABTest[]>({
    queryKey: ['ab-tests', propertyId],
    queryFn: async () => {
      const { data } = await api.get<ABTest[]>('/ab-tests', {
        params: propertyId ? { property_id: propertyId } : undefined,
      });
      return data;
    },
    staleTime: 5 * 60 * 1000,
  });
}

export function useCreateABTest() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: {
      property_id: string;
      variant_a_photo_id: string;
      variant_b_photo_id: string;
      test_variable?: string;
      test_name?: string;
    }): Promise<ABTest> => {
      const { data } = await api.post<ABTest>('/ab-tests', input);
      return data;
    },
    onSuccess: (_data, vars) => {
      queryClient.invalidateQueries({ queryKey: ['ab-tests', vars.property_id] });
    },
  });
}
