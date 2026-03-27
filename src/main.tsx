import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import { ErrorBoundary } from './ErrorBoundary.tsx';

// Polyfill for matchMedia which is sometimes missing or incomplete in some environments
if (typeof window !== 'undefined') {
  if (!window.matchMedia) {
    (window as any).matchMedia = (query: string) => ({
      matches: false,
      media: query,
      onchange: null,
      addListener: () => {},
      removeListener: () => {},
      addEventListener: () => {},
      removeEventListener: () => {},
      dispatchEvent: () => false,
    });
  } else {
    const originalMatchMedia = window.matchMedia;
    (window as any).matchMedia = (query: string) => {
      const mql = originalMatchMedia(query);
      if (!mql) {
        return {
          matches: false,
          media: query,
          onchange: null,
          addListener: () => {},
          removeListener: () => {},
          addEventListener: () => {},
          removeEventListener: () => {},
          dispatchEvent: () => false,
        };
      }
      if (!mql.addListener) (mql as any).addListener = () => {};
      if (!mql.removeListener) (mql as any).removeListener = () => {};
      return mql;
    };
  }
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </StrictMode>,
);
