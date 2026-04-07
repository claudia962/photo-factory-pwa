import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../api';

export interface Photo {
  id: string;
  property_id: string;
  room_type: string | null;
  status: string;
  original_path: string;
  stage1_path: string | null;
  stage2_path: string | null;
  final_path: string | null;
  uploaded_at: string;
  processing_completed_at: string | null;
  is_exterior: boolean;
}

export function usePropertyPhotos(propertyId: string) {
  return useQuery<Photo[]>({
    queryKey: ['photos', 'property', propertyId],
    queryFn: async () => {
      const { data } = await api.get<Photo[]>(`/photos/property/${propertyId}`);
      return data;
    },
    enabled: !!propertyId,
    staleTime: 60 * 1000,
  });
}

export function usePhoto(photoId: string) {
  return useQuery<Photo>({
    queryKey: ['photos', photoId],
    queryFn: async () => {
      const { data } = await api.get<Photo>(`/photos/${photoId}`);
      return data;
    },
    enabled: !!photoId,
    staleTime: 30 * 1000,
  });
}

export function useUploadPhoto() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      propertyId,
      file,
      roomType,
    }: {
      propertyId: string;
      file: File;
      roomType?: string;
    }): Promise<{ photo_id: string }> => {
      const form = new FormData();
      form.append('file', file);
      if (roomType) form.append('room_type', roomType);
      const { data } = await api.post<{ photo_id: string }>(
        `/upload/${propertyId}`,
        form,
        { headers: { 'Content-Type': 'multipart/form-data' } },
      );
      return data;
    },
    onSuccess: (_data, vars) => {
      queryClient.invalidateQueries({ queryKey: ['photos', 'property', vars.propertyId] });
    },
  });
}

export function useTriggerProcessing() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (photoId: string): Promise<void> => {
      await api.post('/process', { photo_id: photoId });
    },
    onSuccess: (_data, photoId) => {
      queryClient.invalidateQueries({ queryKey: ['photos', photoId] });
    },
  });
}
