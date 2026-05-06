// Dashboard 관련 타입 정의

import { FileType } from './document';

// API 응답 타입 (백엔드에서 받는 형식)
export interface DocTypeStatResponse {
  doc_type: string;
  count: number;
}

export interface TopReferencedDocResponse {
  doc_id: string;
  doc_name: string;
  doc_type: string;
  reference_count: number;
}

export interface DocumentStatsResponse {
  total_documents: number;
  doc_type_stats: DocTypeStatResponse[];
  top_referenced_docs: TopReferencedDocResponse[];
}

// 문서 통계 (프론트엔드에서 사용하는 형식)
export interface DocumentStatistics {
  totalDocuments: number;
  documentsByType: Record<FileType, number>;
  topReferencedDocuments: TopReferencedDocument[];
}

// 상위 참조 문서
export interface TopReferencedDocument {
  docId: string;
  docName: string;
  docType: string;
  referenceCount: number;
}

// Call API 응답 타입 (백엔드에서 받는 형식)
export interface HourlyDistributionResponse {
  hour: number;
  call_count: number;
}

export interface CallApiStatsResponse {
  total_api_calls: number;
  avg_response_time: number;
  hourly_distribution: HourlyDistributionResponse[];
  agent_switch_count: number;
  agent_switch_rate: number;
}

// API 호출 통계 (프론트엔드에서 사용하는 형식)
export interface APICallStatistics {
  totalCalls: number;
  activeSessions: number;
  averageConversationLength: number;
  agentSwitchCount: number;
  conversionRate: number;
  timeBasedDistribution: TimeDistributionPoint[];
}

// 시간대별 분포 데이터 포인트
export interface TimeDistributionPoint {
  timeLabel: string;
  callCount: number;
}

// 대시보드 전체 데이터
export interface DashboardData {
  documentStats: DocumentStatistics;
  apiCallStats: APICallStatistics;
}
