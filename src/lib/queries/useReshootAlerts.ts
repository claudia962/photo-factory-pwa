import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../api';

export interface ReshootAlert {
  id: string;
  property_id: string;
  photo_id: string;
  alert_type: string;
  severity: 'critical' | 'high' | 'medium' | 'low';
  reason: string;
  photo_season: string | null;
  current_season: string | null;
  recommended_action: string | null;
  dismissed: boolean;
  actioned: boolean;
  created_at: string;
}

export function useReshootAlerts(propertyId?: string) {
  return useQuery<ReshootAlert[]>({
    queryKey: ['reshoot-alerts', propertyId],
    queryFn: async () => {
      const { data } = await api.get<ReshootAlert[]>('/reshoot-alerts', {
        params: propertyId ? { property_id: propertyId } : undefined,
      });
      return data;
    },
    staleTime: 5 * 60 * 1000,
  });
}

export function useDismissAlert() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (alertId: string): Promise<void> => {
      await api.post(`/reshoot-alerts/${alertId}/dismiss`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reshoot-alerts'] });
    },
  });
}
