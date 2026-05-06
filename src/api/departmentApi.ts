import { fetchWithAuth } from '../utils/apiInterceptor';
import { API_BASE_URL, API_ENDPOINTS } from '../constants/api';

// Types
export interface Department {
  dept_id: number;
  dept_name: string;
  description?: string;
  direct_phone?: string;
  created_at?: string;
  updated_at?: string;
}

// Agent/Member definition - based on common expectations, adjust if API differs
// Agent/Member definition
export interface Agent {
  agent_id?: number; // Optional as not seen in example, but good to have if exists
  agent_name: string;
  dept_id?: number; // Optional
  dept_name: string;
  position?: string;
  role?: string;
  phone_number?: string;
  email?: string;
  [key: string]: any;
}

export interface AgentListResponse {
  items: Agent[];
  total: number;
  agents?: Agent[]; // Backward compatibility just in case
}

export interface DepartmentListResponse {
  departments: Department[];
  total: number;
  items?: Department[]; // For backward compatibility if API returns items
}

export interface CreateDepartmentRequest {
  dept_name: string;
  description?: string;
  direct_phone?: string;
}

export interface UpdateDepartmentRequest {
  dept_name?: string;
  description?: string;
  direct_phone?: string;
}

// Get department list
export const getDepartments = async (page: number = 1, limit: number = 10): Promise<DepartmentListResponse> => {
  const response = await fetchWithAuth(
    `${API_BASE_URL}/departments?page=${page}&limit=${limit}`,
    {
      method: 'GET',
      credentials: 'include'
    }
  );

  if (!response.ok) {
    throw new Error('Failed to fetch departments');
  }

  return response.json();
};

// Create department
export const createDepartment = async (data: CreateDepartmentRequest): Promise<Department> => {
  const response = await fetchWithAuth(
    `${API_BASE_URL}/departments`,
    {
      method: 'POST',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    }
  );

  if (!response.ok) {
    throw new Error('Failed to create department');
  }

  return response.json();
};

// Update department
export const updateDepartment = async (deptId: number, data: UpdateDepartmentRequest): Promise<Department> => {
  const response = await fetchWithAuth(
    `${API_BASE_URL}/departments/${deptId}`,
    {
      method: 'PUT',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    }
  );

  if (!response.ok) {
    throw new Error('Failed to update department');
  }

  return response.json();
};

// Delete department
export const deleteDepartment = async (deptId: number): Promise<void> => {
  const response = await fetchWithAuth(
    `${API_BASE_URL}/departments/${deptId}`,
    {
      method: 'DELETE',
      credentials: 'include'
    }
  );

  if (!response.ok) {
    throw new Error('Failed to delete department');
  }
};

// Get agents list
export const getAgents = async (page: number = 1, limit: number = 10): Promise<AgentListResponse> => {
  const response = await fetchWithAuth(
    `${API_BASE_URL}${API_ENDPOINTS.OPERATORS_AGENTS}?page=${page}&limit=${limit}`,
    {
      method: 'GET',
      credentials: 'include'
    }
  );

  if (!response.ok) {
    throw new Error('Failed to fetch agents');
  }

  const data = await response.json();
  console.log('GET /operators/agents Response:', data);
  return data;
};

// Agent Requests
export interface CreateAgentRequest {
  agent_name: string;
  dept_id: number;
  position?: string;
  role?: string;
  phone_number?: string;
  email?: string;
}

export interface UpdateAgentRequest {
  agent_name?: string;
  dept_id?: number;
  position?: string;
  role?: string;
  phone_number?: string;
  email?: string;
}

// Create agent
export const createAgent = async (data: CreateAgentRequest): Promise<Agent> => {
  const response = await fetchWithAuth(
    `${API_BASE_URL}${API_ENDPOINTS.OPERATORS_AGENTS}`,
    {
      method: 'POST',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    }
  );

  if (!response.ok) {
    throw new Error('Failed to create agent');
  }

  return response.json();
};

// Update agent
export const updateAgent = async (agentId: number, data: UpdateAgentRequest): Promise<Agent> => {
  const response = await fetchWithAuth(
    `${API_BASE_URL}${API_ENDPOINTS.OPERATORS_AGENTS}/${agentId}`,
    {
      method: 'PUT',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    }
  );

  if (!response.ok) {
    throw new Error('Failed to update agent');
  }

  return response.json();
};

// Delete agent
export const deleteAgent = async (agentId: number): Promise<void> => {
  const response = await fetchWithAuth(
    `${API_BASE_URL}${API_ENDPOINTS.OPERATORS_AGENTS}/${agentId}`,
    {
      method: 'DELETE',
      credentials: 'include'
    }
  );

  if (!response.ok) {
    throw new Error('Failed to delete agent');
  }
};

