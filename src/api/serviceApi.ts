import { API_BASE_URL, API_ENDPOINTS } from '../constants/api';

export interface CreateServiceRequest {
  // [Edit]
  svc_id?: string | number;

  // [Step 1]
  svc_name: string;
  svc_type: 'FAQ' | 'OPERATOR' | 'CALLBACK' | 'CLAIM' | 'RESERVE';

  // [Step 2]
  work_start_time?: string;
  work_end_time?: string;
  start_ment?: string;
  out_of_work_ment?: string;
  holiday_days?: number[];
  include_national_holiday?: boolean;
  holiday_ment?: string;
  base_language?: string;
  base_voice?: string;

  // [Step 3]
  claim_connection_use?: boolean;
  notification_config?: {
    methods: string[];
  };
  contacts?: Array<{
    agent_id?: number;
    name: string;
    phone: string;
    secondary_phone?: string;
    email?: string;
    position?: string;
    role?: string;
    dept_id?: number;
  }>;

  // [Step 3 - Operator Specific]
  use_secondary_phone?: boolean;
  confirm_start_enabled?: boolean;
  confirm_start_ment?: string;
  final_confirm_enabled?: boolean;
  similar_people_enabled?: boolean;
  similar_people_ment?: string;
  operator_list_type?: 'white' | 'black' | 'none';
  white_has_number_action?: 'group_connect' | 'bot_connect';
  white_no_number_action?: 'reject' | 'receive';
  white_reject_ment?: string;
  black_has_number_action?: 'reject' | 'receive';
  black_no_number_action?: 'group_connect' | 'bot_connect';
  black_reject_ment?: string;
  // Deprecated fields (kept only for backward compatibility)
  final_confirm_ment?: string;
  blacklist_action_type?: 'reject' | 'receive';
  blacklist_reject_ment?: string;
  blacklist_receive_ment?: string;

  // [Step 4]
  number_type?: 'existing' | 'new';
  phone_number?: string;
  channel_pack?: string;
  overflow_policy?: string;
}

export interface GetServiceListParams {
  svc_name?: string;
  svc_type?: string;
  phone_number?: string;
  channel_pack?: string;
  search?: string;
  page?: number;
  size?: number;
}

export interface ServiceDetailContact {
  agent_id: number;
  name: string;
  position: string | null;
  role?: string | null;
  phone: string | null;
  secondary_phone: string | null;
  email: string | null;
  dept_id: number | null;
  is_available: boolean | null;
}

export interface ServiceDetailResponse {
  svc_id: string;
  tenant_id: string;
  svc_name: string;
  svc_type: string;
  work_start_time: string | null;
  work_end_time: string | null;
  start_ment: string | null;
  out_of_work_ment: string | null;
  holiday_days: number[] | null;
  include_national_holiday: boolean | null;
  holiday_ment: string | null;
  base_language: string | null;
  base_voice: string | null;
  number_type: string | null;
  phone_number: string | null;
  channel_pack: string | null;
  overflow_policy: string | null;
  claim_connection_use: boolean | null;
  notification_config: { methods?: string[] } | null;
  common_config?: Record<string, unknown> | null;
  svc_operator_config?: Record<string, unknown> | null;
  operator_config: Record<string, unknown> | null;
  created_at: string | null;
  contacts: ServiceDetailContact[] | null;
  all_agent?: ServiceDetailContact[] | null;
}

export const getServices = async (params: GetServiceListParams = {}) => {
  try {
    const queryParams = new URLSearchParams();

    if (params.svc_name) queryParams.append('svc_name', params.svc_name);
    if (params.svc_type) queryParams.append('svc_type', params.svc_type);
    if (params.phone_number) queryParams.append('phone_number', params.phone_number);
    if (params.channel_pack) queryParams.append('channel_pack', params.channel_pack);
    if (params.search) queryParams.append('search', params.search);
    if (params.page !== undefined) queryParams.append('page', params.page.toString());
    if (params.size !== undefined) queryParams.append('size', params.size.toString());

    const queryString = queryParams.toString();
    const url = `${API_BASE_URL}${API_ENDPOINTS.SERVICES_LIST}${queryString ? `?${queryString}` : ''}`;

    const response = await fetch(url, {
      method: 'GET',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch services: ${response.statusText}`);
    }

    return await response.json();
  } catch (error) {
    console.error('Error fetching services:', error);
    throw error;
  }
};

export const createService = async (data: CreateServiceRequest) => {
  try {
    const response = await fetch(`${API_BASE_URL}${API_ENDPOINTS.SERVICES_LIST}`, {
      method: 'POST',
      credentials: 'include', // 쿠키 기반 인증
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      throw new Error(`Failed to create service: ${response.statusText}`);
    }

    return await response.json();
  } catch (error) {
    console.error('Error creating service:', error);
    throw error;
  }
};

export const updateService = async (svcId: string | number, data: Omit<CreateServiceRequest, 'svc_id'>) => {
  const id = encodeURIComponent(String(svcId));
  const url = `${API_BASE_URL}${API_ENDPOINTS.SERVICES_LIST}/${id}`;

  const request = async (method: 'PUT' | 'PATCH') => {
    return fetch(url, {
      method,
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });
  };

  try {
    let response = await request('PUT');
    if (!response.ok && response.status === 405) {
      response = await request('PATCH');
    }

    if (!response.ok) {
      throw new Error(`Failed to update service: ${response.statusText}`);
    }

    return await response.json();
  } catch (error) {
    console.error('Error updating service:', error);
    throw error;
  }
};

export const getServiceDetail = async (svcId: string | number): Promise<ServiceDetailResponse> => {
  const id = encodeURIComponent(String(svcId));

  try {
    const response = await fetch(`${API_BASE_URL}${API_ENDPOINTS.SERVICES_LIST}/${id}`, {
      method: 'GET',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch service detail: ${response.statusText}`);
    }

    return await response.json();
  } catch (error) {
    console.error('Error fetching service detail:', error);
    throw error;
  }
};
