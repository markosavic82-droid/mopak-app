import { useState, useEffect } from 'react';

export default function LiveClock() {
  const [time, setTime] = useState(new Date());
  useEffect(() => {
    const interval = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(interval);
  }, []);
  return (
    <span className="font-mono text-[22px] font-semibold text-white/90 tracking-tight">
      {time.toLocaleTimeString('sr-RS', { hour: '2-digit', minute: '2-digit' })}
    </span>
  );
}
