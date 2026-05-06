const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:14100';

const handleResponse = async (response: Response) => {
  if (response.status === 401) {
    // 401 에러 시 로그아웃 처리는 apiInterceptor에서 자동 처리
    console.error('[API] 401 Unauthorized');
  }
  return response;
};

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  user_id: string;
  user_name: string;
  role: string;
  service_type?: string;
  is_first_login: boolean;
}

export interface RegisterRequest {
  tenant_name: string;
  user_name: string;
  user_email: string;
  role: string;
  phone_number?: string;
}

export interface RegisterResponse {
  message: string;
  user: {
    user_id: string;
    user_email: string;
    user_name: string;
  };
}

export interface User {
  user_id: string;
  user_email: string;
  user_name: string;
  phone_number: string;
  role: string;
  created_at: string;
  tenant_id: string;
  tenant_name: string;
}

export interface UsersListResponse {
  total: number;
  users: User[];
}

export const login = async (credentials: LoginRequest): Promise<LoginResponse> => {
  const response = await fetch(`${API_BASE_URL}/auth/login`, {
    method: 'POST',
    credentials: 'include', // 쿠키 포함
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(credentials),
  });

  // 200-299 범위의 성공 응답 또는 307 리다이렉트 모두 처리
  if (response.ok || response.status === 307) {
    const data = await response.json();
    return data;
  }

  // 그 외 에러 처리
  const error = await response.json().catch(() => ({ detail: '로그인에 실패했습니다.' }));
  throw new Error(error.detail || '로그인에 실패했습니다.');
};

export const logout = async (): Promise<void> => {
  const response = await fetch(`${API_BASE_URL}/auth/logout`, {
    method: 'POST',
    credentials: 'include', // 쿠키 포함
    headers: {
      'Content-Type': 'application/json',
    },
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ detail: '로그아웃에 실패했습니다.' }));
    throw new Error(error.detail || '로그아웃에 실패했습니다.');
  }
};

export const register = async (
  userData: RegisterRequest
): Promise<RegisterResponse> => {
  const response = await fetch(`${API_BASE_URL}/auth/register`, {
    method: 'POST',
    credentials: 'include', // 쿠키 포함
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(userData),
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ detail: '사용자 등록에 실패했습니다.' }));
    throw new Error(error.detail || '사용자 등록에 실패했습니다.');
  }

  return response.json();
};

export const addUser = async (
  userData: RegisterRequest
): Promise<RegisterResponse> => {
  return register(userData);
};

export const getUsers = async (): Promise<UsersListResponse> => {
  const response = await fetch(`${API_BASE_URL}/auth/users`, {
    method: 'GET',
    credentials: 'include', // 쿠키 포함
    headers: {
      'Content-Type': 'application/json',
    },
  });

  await handleResponse(response);

  if (!response.ok) {
    const error = await response.json().catch(() => ({ detail: '사용자 목록 조회에 실패했습니다.' }));
    throw new Error(error.detail || '사용자 목록 조회에 실패했습니다.');
  }

  return response.json();
};

export interface ChangePasswordRequest {
  new_password: string;
}

export interface ChangePasswordResponse {
  message: string;
}

export const changePassword = async (
  newPassword: string
): Promise<ChangePasswordResponse> => {
  const response = await fetch(`${API_BASE_URL}/auth/change-password`, {
    method: 'POST',
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ new_password: newPassword }),
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ detail: '비밀번호 변경에 실패했습니다.' }));
    throw new Error(error.detail || '비밀번호 변경에 실패했습니다.');
  }

  return response.json();
};

export interface UpdateUserRequest {
  tenant_name?: string;
  user_name?: string;
  user_email?: string;
  role?: string;
  phone_number?: string;
}

export const updateUser = async (
  userId: string,
  userData: UpdateUserRequest
): Promise<{ message: string }> => {
  const response = await fetch(`${API_BASE_URL}/auth/users/${userId}`, {
    method: 'PUT',
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(userData),
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ detail: '사용자 수정에 실패했습니다.' }));
    throw new Error(error.detail || '사용자 수정에 실패했습니다.');
  }

  return response.json();
};

export const deleteUser = async (
  userId: string
): Promise<{ message: string }> => {
  const response = await fetch(`${API_BASE_URL}/auth/users/${userId}`, {
    method: 'DELETE',
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
    },
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ detail: '사용자 삭제에 실패했습니다.' }));
    throw new Error(error.detail || '사용자 삭제에 실패했습니다.');
  }

  return response.json();
};
