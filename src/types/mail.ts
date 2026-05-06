export interface MailHistoryItem {
  history_id: string | number;
  user_name?: string;
  receiver_email: string;
  subject: string;
  sent_at: string;
}

export interface MailHistoryListResponse {
  items: MailHistoryItem[];
  total: number;
  page: number;
  page_size: number;
  total_pages: number;
}

export interface MailHistoryDetailResponse {
  content: string;
}
