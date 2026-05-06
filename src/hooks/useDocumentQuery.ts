import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { 
  fetchDocuments, 
  deleteDocument, 
  deleteDocuments,
  uploadDocument 
} from '../api/documentApi';
import { useLanguage } from './useLanguage';
import toast from 'react-hot-toast';

/**
 * 문서 목록 조회 Query
 */
export const useDocumentsQuery = (
  searchQuery: string = '',
  filterStatus: string = 'all',
  filterType: string = '',
  sortBy: string = '',
  page: number = 1
) => {
  return useQuery({
    queryKey: ['documents', searchQuery, filterStatus, filterType, sortBy, page],
    queryFn: () => fetchDocuments(searchQuery, filterStatus, filterType, sortBy, page),
    staleTime: 30000, // 30초
    refetchInterval: 60000, // 1분마다 자동 리프레시
  });
};

/**
 * 문서 삭제 Mutation
 */
export const useDeleteDocumentMutation = () => {
  const queryClient = useQueryClient();
  const { t } = useLanguage();

  return useMutation({
    mutationFn: deleteDocument,
    onSuccess: () => {
      // 문서 목록 쿼리 무효화하여 자동 리프레시
      queryClient.invalidateQueries({ queryKey: ['documents'] });
      toast.success(t('deleteSuccess'));
    },
    onError: (error) => {
      console.error('문서 삭제 실패:', error);
      toast.error(t('deleteFailed'));
    },
  });
};

/**
 * 문서 일괄 삭제 Mutation
 */
export const useBatchDeleteDocumentsMutation = () => {
  const queryClient = useQueryClient();
  const { t } = useLanguage();

  return useMutation({
    mutationFn: deleteDocuments,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['documents'] });
      toast.success(t('deleteSuccess'));
    },
    onError: (error) => {
      console.error('문서 삭제 실패:', error);
      toast.error(t('deleteFailed'));
    },
  });
};

/**
 * 문서 업로드 Mutation
 */
export const useUploadDocumentsMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ file, content, language }: { file: File; content: string; language: string }) => {
      return uploadDocument(file, content, language);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['documents'] });
    },
    onError: (error) => {
      console.error('문서 업로드 실패:', error);
      throw error;
    },
  });
};

