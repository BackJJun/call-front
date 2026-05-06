export interface RequestItem {
  id: number;
  svc_id?: string;
  svc_name: string; // Join result
  type: 'CALLBACK' | 'CLAIM';
  category?: string; // e.g. '제품불만' (from svc_operator_contact or separate field)
  customer_name?: string;
  caller_phone: string;
  manager_name?: string; // target_agent or contact
  message?: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  created_at: string;
}

export interface RequestListResponse {
  items: RequestItem[];
  total: number;
  page: number;
  limit: number;
  total_pages: number;
}

export interface RequestFilterParams {
  page?: number;
  limit?: number;
  type?: 'CALLBACK' | 'CLAIM';
  svc_name?: string;
  status?: string;
  manager_name?: string;
  category?: string;
}
