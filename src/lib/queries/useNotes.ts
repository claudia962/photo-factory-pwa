import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../api';

export interface FieldNote {
  id: string;
  note_type: string;
  property_id: string | null;
  room_type: string | null;
  area_name: string | null;
  note_text: string;
  priority: string;
  created_by: string | null;
  created_at: string;
  auto_generated: boolean;
  active: boolean;
}

export interface CreateNoteInput {
  note_type: string;
  property_id?: string;
  room_type?: string;
  note_text: string;
  priority?: string;
  created_by?: string;
}

export function usePropertyNotes(propertyId: string, roomType?: string) {
  return useQuery<FieldNote[]>({
    queryKey: ['notes', propertyId, roomType],
    queryFn: async () => {
      const { data } = await api.get<FieldNote[]>(`/notes/property/${propertyId}`, {
        params: roomType ? { room_type: roomType } : undefined,
      });
      return data;
    },
    enabled: !!propertyId,
    staleTime: 2 * 60 * 1000,
  });
}

export function useCreateNote() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: CreateNoteInput): Promise<FieldNote> => {
      const { data } = await api.post<FieldNote>('/notes', input);
      return data;
    },
    onSuccess: (_data, vars) => {
      if (vars.property_id) {
        queryClient.invalidateQueries({ queryKey: ['notes', vars.property_id] });
      }
    },
  });
}

export function useUpdateNote() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      noteId,
      updates,
    }: {
      noteId: string;
      updates: { note_text?: string; active?: boolean };
    }): Promise<FieldNote> => {
      const { data } = await api.put<FieldNote>(`/notes/${noteId}`, updates);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notes'] });
    },
  });
}
