import { fetchWithAuth } from '../utils/apiInterceptor';
import { API_BASE_URL, API_ENDPOINTS } from '../constants/api';

export type CustomerListType = 'white' | 'black';

export interface CustomerItem {
  id: number;
  name: string;
  phone: string;
  createdAt: string;
}

export interface GetCustomersParams {
  list_type: CustomerListType;
  page?: number;
  limit?: number;
  search?: string;
}

export interface CustomerListResponse {
  items: CustomerItem[];
  total: number;
  raw: unknown;
}

const toArray = (value: unknown): Record<string, unknown>[] => {
  if (Array.isArray(value)) {
    return value.filter((item): item is Record<string, unknown> => typeof item === 'object' && item !== null);
  }
  return [];
};

const toNumber = (value: unknown, fallback: number): number => {
  if (typeof value === 'number' && Number.isFinite(value)) return value;
  if (typeof value === 'string') {
    const parsed = Number(value);
    if (Number.isFinite(parsed)) return parsed;
  }
  return fallback;
};

const normalizeCustomerItem = (item: Record<string, unknown>, index: number): CustomerItem => {
  const id = toNumber(item.id ?? item.customer_id, index + 1);
  const name = String(item.name ?? item.customer_name ?? '');
  const phone = String(
    item.phone ??
    item.phone_number ??
    item.customer_phone_number ??
    item.caller_phone ??
    ''
  );
  const createdAtRaw = item.created_at ?? item.createdAt;

  return {
    id,
    name,
    phone,
    createdAt: createdAtRaw ? String(createdAtRaw) : new Date().toISOString(),
  };
};

const normalizeCustomerListResponse = (raw: unknown): CustomerListResponse => {
  const root = (raw && typeof raw === 'object') ? (raw as Record<string, unknown>) : {};

  const candidates = [
    root.items,
    root.customers,
    root.results,
    root.data,
    (root.data && typeof root.data === 'object') ? (root.data as Record<string, unknown>).items : undefined,
  ];

  const firstArray = candidates.map(toArray).find((arr) => arr.length > 0) ?? [];
  const items = firstArray.map(normalizeCustomerItem);
  const total = toNumber(root.total ?? root.count ?? root.total_count, items.length);

  return {
    items,
    total,
    raw,
  };
};

export const getCustomers = async (params: GetCustomersParams): Promise<CustomerListResponse> => {
  const queryParams = new URLSearchParams();
  queryParams.append('list_type', params.list_type);
  if (params.page !== undefined) queryParams.append('page', String(params.page));
  if (params.limit !== undefined) queryParams.append('limit', String(params.limit));
  if (params.search) queryParams.append('search', params.search);

  const response = await fetchWithAuth(
    `${API_BASE_URL}${API_ENDPOINTS.CUSTOMERS_LIST}?${queryParams.toString()}`,
    {
      method: 'GET',
      credentials: 'include',
    }
  );

  if (!response.ok) {
    throw new Error('Failed to fetch customers');
  }

  const raw = await response.json();
  return normalizeCustomerListResponse(raw);
};
