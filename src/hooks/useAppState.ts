import { useContext } from 'react';
import { AppContext, type AppContextValue } from '../context/appContextInstance';

export function useAppState(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useAppState must be used inside AppProvider');
  }
  return ctx;
}
