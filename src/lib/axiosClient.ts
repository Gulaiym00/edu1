import axios from 'axios';

export const ELCHO_API_URL =
  process.env.NEXT_PUBLIC_ELCHO_API_URL?.replace(/\/$/, '') ||
  'https://api-crud.elcho.dev/api/v1/b02b8-77269-bfe7d/veravla-edu';

export const apiClient = axios.create({
  baseURL: ELCHO_API_URL,
});

apiClient.interceptors.request.use((config) => {
  const method = config.method?.toLowerCase();
  if (method === 'post' || method === 'put' || method === 'patch') {
    config.headers.set('Content-Type', 'application/json');
  }
  return config;
});

export type ElchoRecord = {
  id?: number | string;
  _id?: number | string;
  type: string;
  entityId?: number;
  [key: string]: unknown;
};

export type ElchoListResponse = {
  success: boolean;
  data: ElchoRecord[];
  current_page: number;
  per_page: number;
  total_pages: number;
  total_items: number;
};

export function recordKey(record: ElchoRecord): string {
  // Elcho API: _id — реальный ключ записи; id часто совпадает с entityId и ломает DELETE.
  const key = record._id ?? record.id;
  if (key === undefined || key === null || key === '') {
    throw new Error('Запись без идентификатора');
  }
  return String(key);
}
