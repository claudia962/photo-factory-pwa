import axios from 'axios';

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:8001';

const api = axios.create({
  baseURL: `${API_BASE_URL}/api`,
  timeout: 30000,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    const message =
      err.response?.data?.detail ||
      err.response?.data?.message ||
      err.message ||
      'Request failed';
    return Promise.reject(new Error(message));
  },
);

export default api;

// MinIO / S3 image URL builder
const MINIO_BASE =
  process.env.NEXT_PUBLIC_MINIO_URL || 'http://localhost:9000';
const MINIO_BUCKET =
  process.env.NEXT_PUBLIC_MINIO_BUCKET || 'photo-factory';

/**
 * Convert a relative storage path (e.g. "originals/uuid/uuid.jpg")
 * to a full MinIO URL.
 */
export function photoUrl(path: string | null | undefined): string | null {
  if (!path) return null;
  return `${MINIO_BASE}/${MINIO_BUCKET}/${path}`;
}
