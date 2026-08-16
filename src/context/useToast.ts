import { useContext } from 'react';
import { ToastContext, type ToastContextValue } from './toast-context';

export const useToast = (): ToastContextValue => {
  const context = useContext(ToastContext);

  if (context === undefined) {
    throw new Error('useToast must be used within a ToastProvider');
  }

  return context;
};
