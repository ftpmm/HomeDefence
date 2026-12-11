import { useEffect, useRef } from 'react';
import { startUnifiedGame } from './unified/gameRuntime';
import { installCapacitorBridge } from './unified/capacitorBridge';

export default function App() {
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    installCapacitorBridge();
    const el = containerRef.current;
    if (!el) return;
    const handle = startUnifiedGame(el);
    return () => {
      handle.destroy();
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="w-full h-full bg-slate-950 overflow-hidden touch-none select-none"
    />
  );
}
