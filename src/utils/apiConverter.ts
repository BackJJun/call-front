/**
 * API 응답 데이터 변환 유틸리티
 */

import { Document, APIDocument } from '../types';

/**
 * API 문서를 프론트엔드 형식으로 변환
 */
export const convertAPIDocumentToDocument = (apiDoc: APIDocument): Document => {
  // upload_date 또는 created_at 사용 (API 응답에 따라)
  const dateTime = apiDoc.upload_date || apiDoc.created_at || '';
  
  // 파일 형식에서 점(.) 제거 (예: ".docx" -> "docx")
  const fileType = apiDoc.doc_type.startsWith('.') 
    ? apiDoc.doc_type.substring(1) 
    : apiDoc.doc_type;
  
  return {
    id: apiDoc.doc_id,
    name: apiDoc.doc_name,
    fileType: fileType as any,
    uploadDate: dateTime,
    uploadTime: dateTime,
    status: 'success', // API에서 status를 제공하지 않으므로 기본값
    size: apiDoc.file_size,
    minioUrl: apiDoc.minio_url,
  };
};

