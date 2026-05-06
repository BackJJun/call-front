// 공통 타입 정의

// 테마 타입
export type Theme = 'light' | 'dark';

// 언어 타입
export type Language = 'ko' | 'ja';

// 버튼 변형 타입
export type ButtonVariant = 'primary' | 'secondary' | 'text';

// 버튼 크기
export type ButtonSize = 'small' | 'medium' | 'large';

// 페이지네이션 정보
export interface PaginationInfo {
  currentPage: number;
  totalPages: number;
  itemsPerPage: number;
  totalItems: number;
}

