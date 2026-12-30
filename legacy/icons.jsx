import React from 'react';

const paths = {
  shell: 'M7 19C4 17 2 13 3 9c.3-1.5 1.4-2.1 2.8-1.7C5.5 4.7 7.5 3.7 9 5c.5-2 2.5-2.9 3.2-.3 1-2.5 2.9-1.6 3.5.4C17 3.8 19 5 18.6 7.4c1.7-.4 2.7.6 2.5 2.1-.3 4-2.5 7.3-5.2 9.5M7 19h9v2H7zm-.8-10 3.3 9m-.1-12 2 12m4-12-1.3 12m4-9-2.5 9',
  close: 'm6 6 12 12M18 6 6 18',
  lock: 'M5 11h14v10H5zM8 11V7a4 4 0 0 1 8 0v4m-4 4v2',
  gift: 'M4 11h16v10H4zM3 7h18v4H3zm9 0v14m0-14c-5 0-6-1-6-3a2 2 0 0 1 2-2c2 0 4 5 4 5Zm0 0c5 0 6-1 6-3a2 2 0 0 0-2-2c-2 0-4 5-4 5Z',
  lantern: 'M9 3h6m-3 0V1m-5 6c1-2 3-3 5-3s4 1 5 3c3 4 2 8-2 10H9C5 15 4 11 7 7Zm5-2c-3 3-3 9 0 12m0-12c3 3 3 9 0 12m-3 2h6m-3 0v3',
  ticket: 'M3 6h18v4a2 2 0 0 0 0 4v4H3v-4a2 2 0 0 0 0-4zm12 0v2m0 3v2m0 3v2',
  check: 'm5 12 4 4L19 6',
  spark: 'M12 2l2.7 7.3L22 12l-7.3 2.7L12 22l-2.7-7.3L2 12l7.3-2.7L12 2z',
  coffee: 'M4 8h13v5a6 6 0 0 1-6 6h-1a6 6 0 0 1-6-6zm13 1h2a2.5 2.5 0 0 1 0 5h-2M3 22h17M8 2v3m5-3v3',
  mountain: 'm2 19 7-12 4 7 3-5 6 10zM13 5h.01',
  heart: 'M20.8 4.6a5.5 5.5 0 0 0-7.8 0l-1 1-1-1a5.5 5.5 0 0 0-7.8 7.8l8.8 8.5 8.8-8.5a5.5 5.5 0 0 0 0-7.8Z',
  cake: 'M4 20h16V10H4v10zm0-5q2 3 4 0 2 3 4 0 2 3 4 0 2 3 4 0M8 10V6m4 4V4m4 6V6M3 22h18',
  plus: 'M12 5v14M5 12h14',
  image: 'M3 4h18v16H3zM3 16l5-5 4 4 3-3 6 6M16 8h.01',
  arrow: 'M4 12h15m-6-6 6 6-6 6',
  chevron: 'm9 5 7 7-7 7',
  play: 'm8 4 12 8-12 8z',
  pause: 'M9 5v14m6-14v14',
  map: 'm3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3zm6-3v15m6-12v15',
  paw: 'M6 17c0-2 3-5 6-5s6 3 6 5-2 4-6 2c-4 2-6 0-6-2Zm-2-6a1.5 2 0 1 0 0-4 1.5 2 0 0 0 0 4Zm5-3a1.5 2 0 1 0 0-4 1.5 2 0 0 0 0 4Zm6 0a1.5 2 0 1 0 0-4 1.5 2 0 0 0 0 4Zm5 3a1.5 2 0 1 0 0-4 1.5 2 0 0 0 0 4Z',
};

export function Icon({ name, size = 20 }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.55" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={paths[name]} /></svg>;
}
