'use client';

import { useEffect, useState } from 'react';

export function LocalTime() {
  const [time, setTime] = useState('--:--');

  useEffect(() => {
    const update = () => setTime(new Intl.DateTimeFormat(undefined, { hour: '2-digit', minute: '2-digit' }).format(new Date()));
    const initial = window.setTimeout(update, 0);
    const interval = window.setInterval(update, 30_000);
    return () => { window.clearTimeout(initial); window.clearInterval(interval); };
  }, []);

  return <span className="time-pill" aria-label={`Local time ${time}`}>{time}</span>;
}
