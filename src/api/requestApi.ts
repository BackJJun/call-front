import { RequestListResponse, RequestFilterParams, RequestItem } from '../types';

// Mock Data
const MOCK_REQUESTS: RequestItem[] = [
  { id: 1, svc_name: '퓨렌스정육 가산점', type: 'CLAIM', category: '제품불만', customer_name: '홍길동', caller_phone: '010-1234-5678', manager_name: '신현삼', status: 'completed', created_at: '2023-11-20 14:30' },
  { id: 2, svc_name: '퓨렌스정육 가산점', type: 'CLAIM', category: '해지요청', customer_name: '홍길순', caller_phone: '010-1234-5678', manager_name: '신현삼', status: 'pending', created_at: '2023-11-20 13:15' },
  { id: 3, svc_name: '퓨렌스정육 가산점', type: 'CLAIM', category: '대외민원', customer_name: '홍길이', caller_phone: '010-1234-5678', manager_name: '신현삼', status: 'pending', created_at: '2023-11-19 16:45' },
  { id: 4, svc_name: '퓨렌스정육 가산점', type: 'CLAIM', category: '기술이슈', customer_name: '홍길삼', caller_phone: '010-1234-5678', manager_name: '신현삼', status: 'pending', created_at: '2023-11-19 10:20' },
  { id: 5, svc_name: '퓨렌스정육 가산점', type: 'CLAIM', category: '환불요청', customer_name: '홍길사', caller_phone: '010-1234-5678', manager_name: '신현삼', status: 'pending', created_at: '2023-11-18 09:10' },
  { id: 6, svc_name: '퓨렌스정육 가산점', type: 'CLAIM', category: 'CS불만', customer_name: '홍길오', caller_phone: '010-1234-5678', manager_name: '신현삼', status: 'pending', created_at: '2023-11-17 14:00' },
  
  { id: 101, svc_name: '퓨렌스정육 가산점', type: 'CALLBACK', customer_name: '김철수', caller_phone: '010-5555-4444', status: 'pending', created_at: '2023-11-20 15:00' },
  { id: 102, svc_name: '퓨렌스정육 가산점', type: 'CALLBACK', customer_name: '이영희', caller_phone: '010-9876-5432', status: 'completed', created_at: '2023-11-20 12:00' },
  { id: 103, svc_name: '퓨렌스정육 가산점', type: 'CALLBACK', customer_name: '박지성', caller_phone: '010-7777-8888', status: 'failed', created_at: '2023-11-19 11:30' },
];

export const getRequests = async (params: RequestFilterParams): Promise<RequestListResponse> => {
  // Simulate API delay
  await new Promise(resolve => setTimeout(resolve, 500));

  const filtered = MOCK_REQUESTS.filter(item => {
    if (params.type && item.type !== params.type) return false;
    if (params.svc_name && !item.svc_name.includes(params.svc_name)) return false;
    if (params.status && item.status !== params.status) return false;
    if (params.category && item.category !== params.category) return false;
    if (params.manager_name && item.manager_name !== params.manager_name) return false;
    return true;
  });

  const page = params.page || 1;
  const limit = params.limit || 10;
  const total = filtered.length;
  const total_pages = Math.ceil(total / limit);
  
  const start = (page - 1) * limit;
  const end = start + limit;
  const items = filtered.slice(start, end);

  return {
    items,
    total,
    page,
    limit,
    total_pages
  };
};
