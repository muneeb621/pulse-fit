import { useEffect } from 'react';

export function usePageTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} · PulseFit` : 'PulseFit — Train smarter. Live stronger.';
  }, [title]);
}
