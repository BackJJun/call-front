export type ServiceType = 'FAQ' | 'OPERATOR' | 'CALLBACK' | 'CLAIM' | 'RESERVATION';
export type OperatorListType = 'white' | 'black' | 'none' | null;
export type ListNumberActionType = 'group_connect' | 'bot_connect' | null;
export type ListNoNumberActionType = 'reject' | 'receive' | null;

export interface Contact {
  id: number;
  agent_id?: number;
  name: string;
  position: string;
  role: string;
  phone: string;
  secondary_phone?: string;
  email: string;
  dept_id?: number;
  dept_name?: string;
}
