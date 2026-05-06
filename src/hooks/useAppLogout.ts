import { useCallback } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useAuth } from '../contexts/AuthContext';
import { useDocument } from './useDocument';

export const useAppLogout = () => {
  const queryClient = useQueryClient();
  const { logout } = useAuth();
  const { resetDocumentState } = useDocument();

  return useCallback(() => {
    queryClient.clear();
    resetDocumentState();
    logout();
  }, [queryClient, resetDocumentState, logout]);
};
