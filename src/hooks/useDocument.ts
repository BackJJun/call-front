/**
 * useDocument 커스텀 훅
 */

import { useContext } from 'react';
import { DocumentContext } from '../contexts/DocumentContext';

export const useDocument = () => {
  const context = useContext(DocumentContext);
  if (context === undefined) {
    throw new Error('useDocument must be used within a DocumentProvider');
  }
  return context;
};

