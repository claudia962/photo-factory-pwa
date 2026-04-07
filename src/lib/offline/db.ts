import Dexie, { type Table } from 'dexie';

export interface OfflinePhoto {
  id?: number;
  localUri: string;
  propertyId: string;
  roomType?: string;
  capturedAt: number;
  status: 'queued' | 'uploading' | 'uploaded' | 'failed';
  retryCount: number;
  photoId?: string; // set after successful upload
}

export interface OfflineNote {
  id?: number;
  tempId: string;
  propertyId: string;
  roomType?: string;
  noteText: string;
  priority: string;
  createdAt: number;
  synced: boolean;
}

export interface CachedProperty {
  id: string;
  data: unknown;
  cachedAt: number;
}

export interface CachedShootGuide {
  propertyId: string;
  data: unknown;
  cachedAt: number;
}

class PhotoFactoryDB extends Dexie {
  offlinePhotos!: Table<OfflinePhoto>;
  offlineNotes!: Table<OfflineNote>;
  properties!: Table<CachedProperty>;
  shootGuides!: Table<CachedShootGuide>;

  constructor() {
    super('PhotoFactoryDB');
    this.version(1).stores({
      offlinePhotos: '++id, propertyId, status, capturedAt',
      offlineNotes: '++id, tempId, propertyId, synced',
      properties: 'id, cachedAt',
      shootGuides: 'propertyId, cachedAt',
    });
  }
}

export const db = new PhotoFactoryDB();

// ─── Helpers ─────────────────────────────────────────────────────────────────

export async function queuePhoto(photo: Omit<OfflinePhoto, 'id'>): Promise<number> {
  return db.offlinePhotos.add(photo) as Promise<number>;
}

export async function getPendingPhotos(): Promise<OfflinePhoto[]> {
  return db.offlinePhotos.where('status').anyOf(['queued', 'failed']).toArray();
}

export async function updatePhotoStatus(
  id: number,
  status: OfflinePhoto['status'],
  photoId?: string,
): Promise<void> {
  await db.offlinePhotos.update(id, { status, ...(photoId ? { photoId } : {}) });
}

export async function queueNote(note: Omit<OfflineNote, 'id'>): Promise<number> {
  return db.offlineNotes.add(note) as Promise<number>;
}

export async function getUnsyncedNotes(): Promise<OfflineNote[]> {
  return db.offlineNotes.where('synced').equals(0).toArray();
}

export async function cacheProperty(id: string, data: unknown): Promise<void> {
  await db.properties.put({ id, data, cachedAt: Date.now() });
}

export async function getCachedProperty(id: string): Promise<unknown | null> {
  const record = await db.properties.get(id);
  return record?.data ?? null;
}

export async function cacheShootGuide(propertyId: string, data: unknown): Promise<void> {
  await db.shootGuides.put({ propertyId, data, cachedAt: Date.now() });
}

export async function getCachedShootGuide(propertyId: string): Promise<unknown | null> {
  const record = await db.shootGuides.get(propertyId);
  return record?.data ?? null;
}
