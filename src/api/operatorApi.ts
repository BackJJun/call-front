const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:14100';

export interface Operator {
  id: number;
  tenant_id: string;
  operator_name: string;
  department: string;
  phone_number: string;
  status: boolean;
  created_at: string;
}

export interface AddOperatorRequest {
  operator_name: string;
  department: string;
  phone_number: string;
}

export interface AddOperatorResponse {
  message: string;
  operator_id: number;
}

export interface OperatorsListResponse {
  items: Operator[];
  total: number;
  page: number;
  page_size: number;
  total_pages: number;
}

/**
 * 교환원 개별 추가
 */
export const addOperator = async (
  operatorData: AddOperatorRequest
): Promise<AddOperatorResponse> => {
  const response = await fetch(`${API_BASE_URL}/operators`, {
    method: 'POST',
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(operatorData),
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ detail: '교환원 추가에 실패했습니다.' }));
    throw new Error(error.detail || '교환원 추가에 실패했습니다.');
  }

  return response.json();
};

/**
 * 교환원 엑셀 일괄 등록
 */
export const uploadOperatorExcel = async (
  file: File
): Promise<{ message: string; count: number }> => {
  const formData = new FormData();
  formData.append('file', file);

  const response = await fetch(`${API_BASE_URL}/operators/upload-excel`, {
    method: 'POST',
    credentials: 'include',
    body: formData,
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ detail: '엑셀 업로드에 실패했습니다.' }));
    throw new Error(error.detail || '엑셀 업로드에 실패했습니다.');
  }

  return response.json();
};

/**
 * 교환원 목록 조회
 */
export const getOperators = async (
  department?: string,
  searchTerm?: string,
  page: number = 1,
  pageSize: number = 10
): Promise<OperatorsListResponse> => {
  const params = new URLSearchParams({
    page: page.toString(),
    page_size: pageSize.toString(),
  });

  if (department && department !== 'all') {
    params.append('department', department);
  }

  if (searchTerm) {
    params.append('search', searchTerm);
  }

  const response = await fetch(`${API_BASE_URL}/operators?${params.toString()}`, {
    method: 'GET',
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
    },
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ detail: '교환원 목록 조회에 실패했습니다.' }));
    throw new Error(error.detail || '교환원 목록 조회에 실패했습니다.');
  }

  return response.json();
};

/**
 * 교환원 수정
 */
export const updateOperator = async (
  operatorId: number,
  operatorData: Partial<AddOperatorRequest> & { status?: boolean }
): Promise<{ message: string }> => {
  const response = await fetch(`${API_BASE_URL}/operators/${operatorId}`, {
    method: 'PUT',
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(operatorData),
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ detail: '교환원 수정에 실패했습니다.' }));
    throw new Error(error.detail || '교환원 수정에 실패했습니다.');
  }

  return response.json();
};

/**
 * 교환원 삭제
 */
export const deleteOperator = async (
  operatorId: number
): Promise<{ message: string }> => {
  const response = await fetch(`${API_BASE_URL}/operators/${operatorId}`, {
    method: 'DELETE',
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
    },
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ detail: '교환원 삭제에 실패했습니다.' }));
    throw new Error(error.detail || '교환원 삭제에 실패했습니다.');
  }

  return response.json();
};

/**
 * 교환원 엑셀 양식 다운로드
 */
export const downloadOperatorTemplate = async (): Promise<Blob> => {
  const response = await fetch(`${API_BASE_URL}/operators/template`, {
    method: 'GET',
    credentials: 'include',
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ detail: '양식 다운로드에 실패했습니다.' }));
    throw new Error(error.detail || '양식 다운로드에 실패했습니다.');
  }

  return response.blob();
};
