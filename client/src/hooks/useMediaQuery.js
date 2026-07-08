import { useEffect, useState } from 'react';

const MQ = '(min-width: 768px)';

/** True when viewport is desktop (md breakpoint and up). */
export function useIsDesktop() {
  const [isDesktop, setIsDesktop] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia(MQ).matches : true
  );

  useEffect(() => {
    const mq = window.matchMedia(MQ);
    const onChange = () => setIsDesktop(mq.matches);
    onChange();
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  return isDesktop;
}
