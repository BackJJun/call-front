import { 
  DashboardData, 
  DocumentStatsResponse, 
  DocumentStatistics, 
  DocTypeStatResponse, 
  TopReferencedDocResponse,
  CallApiStatsResponse,
  APICallStatistics,
  HourlyDistributionResponse
} from '../types/dashboard';
import { API_BASE_URL, API_ENDPOINTS } from '../constants';

export type ErrorType = 'network' | 'timeout' | 'invalid_data' | 'server' | 'unknown';

export class DashboardError extends Error {
  type: ErrorType;
  retryable: boolean;

  constructor(message: string, type: ErrorType, retryable: boolean = true) {
    super(message);
    this.name = 'DashboardError';
    this.type = type;
    this.retryable = retryable;
  }
}

/**
 * 임시 대시보드 데이터 생성
 * @returns 임시 대시보드 데이터
 */
const generateMockDashboardData = (): DashboardData => {
  return {
    documentStats: {
      totalDocuments: 156,
      documentsByType: {
        txt: 42,
        docx: 68,
        xlsx: 31,
        pdf: 15,
      },
      topReferencedDocuments: [
        {
          docId: 'doc-001',
          docName: '제품 사용 설명서.pdf',
          docType: 'pdf',
          referenceCount: 342,
        },
        {
          docId: 'doc-002',
          docName: '고객 서비스 가이드.docx',
          docType: 'docx',
          referenceCount: 287,
        },
        {
          docId: 'doc-003',
          docName: 'FAQ 문서.txt',
          docType: 'txt',
          referenceCount: 215,
        },
        {
          docId: 'doc-004',
          docName: '기술 사양서.pdf',
          docType: 'pdf',
          referenceCount: 189,
        },
        {
          docId: 'doc-005',
          docName: '정책 및 약관.docx',
          docType: 'docx',
          referenceCount: 156,
        },
      ],
    },
    apiCallStats: {
      totalCalls: 1847,
      activeSessions: 12,
      averageConversationLength: 8.3,
      agentSwitchCount: 434,
      conversionRate: 23.5,
      timeBasedDistribution: [
        { timeLabel: '00:00', callCount: 23 },
        { timeLabel: '01:00', callCount: 15 },
        { timeLabel: '02:00', callCount: 8 },
        { timeLabel: '03:00', callCount: 5 },
        { timeLabel: '04:00', callCount: 12 },
        { timeLabel: '05:00', callCount: 28 },
        { timeLabel: '06:00', callCount: 45 },
        { timeLabel: '07:00', callCount: 67 },
        { timeLabel: '08:00', callCount: 89 },
        { timeLabel: '09:00', callCount: 134 },
        { timeLabel: '10:00', callCount: 156 },
        { timeLabel: '11:00', callCount: 142 },
        { timeLabel: '12:00', callCount: 98 },
        { timeLabel: '13:00', callCount: 112 },
        { timeLabel: '14:00', callCount: 145 },
        { timeLabel: '15:00', callCount: 167 },
        { timeLabel: '16:00', callCount: 178 },
        { timeLabel: '17:00', callCount: 134 },
        { timeLabel: '18:00', callCount: 89 },
        { timeLabel: '19:00', callCount: 67 },
        { timeLabel: '20:00', callCount: 54 },
        { timeLabel: '21:00', callCount: 43 },
        { timeLabel: '22:00', callCount: 32 },
        { timeLabel: '23:00', callCount: 25 },
      ],
    },
  };
};

/**
 * Call API 응답을 프론트엔드 형식으로 변환
 */
const transformCallApiStats = (response: CallApiStatsResponse): APICallStatistics => {
  // 24시간 전체 데이터를 0으로 초기화
  const hourlyMap = new Map<number, number>();
  for (let i = 0; i < 24; i++) {
    hourlyMap.set(i, 0);
  }

  // API 응답 데이터로 업데이트
  response.hourly_distribution.forEach((item: HourlyDistributionResponse) => {
    hourlyMap.set(item.hour, item.call_count);
  });

  // 0~23시까지 순서대로 배열 생성
  const timeBasedDistribution = Array.from({ length: 24 }, (_, hour) => ({
    timeLabel: `${hour.toString().padStart(2, '0')}:00`,
    callCount: hourlyMap.get(hour) || 0,
  }));

  return {
    totalCalls: response.total_api_calls,
    activeSessions: 0, // API에서 제공하지 않음
    averageConversationLength: response.avg_response_time,
    agentSwitchCount: response.agent_switch_count,
    conversionRate: response.agent_switch_rate,
    timeBasedDistribution,
  };
};

/**
 * API 응답을 프론트엔드 형식으로 변환
 */
const transformDocumentStats = (response: DocumentStatsResponse): DocumentStatistics => {
  // doc_type_stats를 Record<FileType, number> 형식으로 변환
  const documentsByType: Record<string, number> = {
    txt: 0,
    docx: 0,
    xlsx: 0,
    pdf: 0,
  };

  response.doc_type_stats.forEach((stat: DocTypeStatResponse) => {
    const type = stat.doc_type.toLowerCase();
    // manual, faq 등을 txt로 매핑
    if (type === 'manual' || type === 'faq' || type === 'txt') {
      documentsByType.txt += stat.count;
    } else if (type === 'docx' || type === 'word') {
      documentsByType.docx += stat.count;
    } else if (type === 'xlsx' || type === 'excel') {
      documentsByType.xlsx += stat.count;
    } else if (type === 'pdf') {
      documentsByType.pdf += stat.count;
    }
  });

  return {
    totalDocuments: response.total_documents,
    documentsByType: documentsByType as Record<'txt' | 'docx' | 'xlsx' | 'pdf', number>,
    topReferencedDocuments: response.top_referenced_docs.map((doc: TopReferencedDocResponse) => ({
      docId: doc.doc_id,
      docName: doc.doc_name,
      docType: doc.doc_type,
      referenceCount: doc.reference_count,
    })),
  };
};

/**
 * 대시보드 통계 데이터 조회
 * @param startDate - 시작일 (YYYY-MM-DD)
 * @param endDate - 종료일 (YYYY-MM-DD)
 * @returns 문서 통계 및 API 호출 통계를 포함한 대시보드 데이터
 */
export const fetchDashboardData = async (startDate?: string, endDate?: string): Promise<DashboardData> => {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 10000);

  try {
    // URL에 쿼리 파라미터 추가
    const params = new URLSearchParams();
    if (startDate) {
      params.append('start_date', startDate);
    }
    if (endDate) {
      params.append('end_date', endDate);
    }
    const queryString = params.toString();
    const url = `${API_BASE_URL}${API_ENDPOINTS.DASHBOARD_STATISTICS}${queryString ? `?${queryString}` : ''}`;

    const response = await fetch(url, {
      credentials: 'include',
      signal: controller.signal,
    });
    
    clearTimeout(timeoutId);
    
    if (!response.ok) {
      if (response.status >= 500) {
        throw new DashboardError(
          '서버 오류가 발생했습니다. 잠시 후 다시 시도해주세요.',
          'server',
          true
        );
      } else if (response.status === 404) {
        throw new DashboardError(
          '대시보드 데이터를 찾을 수 없습니다.',
          'server',
          false
        );
      } else {
        throw new DashboardError(
          '대시보드 데이터를 가져오는데 실패했습니다.',
          'server',
          true
        );
      }
    }
    
    const docStatsResponse: DocumentStatsResponse = await response.json();
    
    // Validate data structure (allow empty data)
    if (!docStatsResponse || typeof docStatsResponse.total_documents !== 'number') {
      throw new DashboardError(
        '잘못된 데이터 형식입니다. 관리자에게 문의하세요.',
        'invalid_data',
        false
      );
    }
    
    // 문서 통계 변환
    const documentStats = transformDocumentStats(docStatsResponse);
    
    // Call API 통계 조회
    let apiCallStats: APICallStatistics;
    try {
      const callApiParams = new URLSearchParams();
      if (startDate) {
        callApiParams.append('start_date', startDate);
      }
      if (endDate) {
        callApiParams.append('end_date', endDate);
      }
      const callApiQueryString = callApiParams.toString();
      const callApiUrl = `${API_BASE_URL}${API_ENDPOINTS.DASHBOARD_CALL_API}${callApiQueryString ? `?${callApiQueryString}` : ''}`;

      const callApiResponse = await fetch(callApiUrl, {
        credentials: 'include',
        signal: controller.signal,
      });

      if (callApiResponse.ok) {
        const callApiData: CallApiStatsResponse = await callApiResponse.json();
        apiCallStats = transformCallApiStats(callApiData);
      } else {
        // Call API 실패 시 빈 데이터 사용
        console.warn('⚠️ Call API statistics fetch failed (status:', callApiResponse.status, '), using empty data');
        apiCallStats = {
          totalCalls: 0,
          activeSessions: 0,
          averageConversationLength: 0,
          agentSwitchCount: 0,
          conversionRate: 0,
          timeBasedDistribution: Array.from({ length: 24 }, (_, hour) => ({
            timeLabel: `${hour.toString().padStart(2, '0')}:00`,
            callCount: 0,
          })),
        };
      }
    } catch (error) {
      // Call API 오류 시 임시 데이터 사용
      console.warn('⚠️ Call API statistics error, using mock data:', error);
      apiCallStats = generateMockDashboardData().apiCallStats;
    }
    
    return {
      documentStats,
      apiCallStats,
    };
  } catch (error) {
    clearTimeout(timeoutId);
    
    if (error instanceof DashboardError) {
      console.error('fetchDashboardData error:', error);
      throw error;
    }
    
    // Handle abort/timeout
    if (error instanceof Error && error.name === 'AbortError') {
      throw new DashboardError(
        '요청 시간이 초과되었습니다. 네트워크 연결을 확인해주세요.',
        'timeout',
        true
      );
    }
    
    // Handle network errors
    if (error instanceof TypeError) {
      throw new DashboardError(
        '네트워크 연결에 실패했습니다. 인터넷 연결을 확인해주세요.',
        'network',
        true
      );
    }
    
    // Handle JSON parsing errors
    if (error instanceof SyntaxError) {
      throw new DashboardError(
        '데이터 형식 오류가 발생했습니다.',
        'invalid_data',
        false
      );
    }
    
    // Unknown error
    console.error('fetchDashboardData unknown error:', error);
    throw new DashboardError(
      '알 수 없는 오류가 발생했습니다.',
      'unknown',
      true
    );
  }
};
