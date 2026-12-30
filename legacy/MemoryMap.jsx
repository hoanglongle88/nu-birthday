import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Icon } from './icons';
import { stops } from './journey';
import { chapters, verticalStops } from './overworld-layout';

const compactQuery = '(max-width: 710px)';

export function MemoryMap({ selected, onSelect, onArrival, onWalk, unlocked, interactive, mapRef, children }) {
  const viewport = useRef(null);
  const activePin = useRef(null);
  const previousView = useRef({ compact: false, selected });
  const touchDirection = useRef(0);
  const [compact, setCompact] = useState(() => window.matchMedia(compactQuery).matches);
  const [stage, setStage] = useState('loading');
  const live = useRef(null);
  const marks = compact ? verticalStops : stops;

  useEffect(() => {
    const media = window.matchMedia(compactQuery);
    const setLayout = () => setCompact(media.matches);
    media.addEventListener('change', setLayout);
    return () => media.removeEventListener('change', setLayout);
  }, []);

  useEffect(() => {
    if (!interactive) touchDirection.current = 0;
    live.current = {
      selected, unlocked, compact, interactive,
      get direction() { return touchDirection.current; },
      arrive: onArrival, walk: onWalk,
      ready: () => setStage('ready'),
    };
  }, [selected, unlocked, compact, interactive, onArrival, onWalk]);

  useEffect(() => {
    let instance;
    let disposed = false;
    import('./overworld.js').then(({ createOverworld }) => {
      if (!disposed) instance = createOverworld(viewport.current, live);
    }).catch(() => { if (!disposed) setStage('fallback'); });
    return () => {
      disposed = true;
      instance?.destroy();
    };
  }, []);

  useEffect(() => {
    if (stage !== 'fallback') return;
    onArrival(selected);
  }, [onArrival, selected, stage]);

  useLayoutEffect(() => {
    const previous = previousView.current;
    previousView.current = { compact, selected };
    if (!compact || (previous.compact && previous.selected === selected)) return;
    const pin = activePin.current;
    if (!pin) return;
    const bounds = pin.getBoundingClientRect();
    const center = bounds.top + bounds.height / 2;
    const dockHeight = document.querySelector('.mobile-journey')?.getBoundingClientRect().height ?? 0;
    const visible = bounds.top > 70 && bounds.bottom < window.innerHeight - dockHeight;
    if (previous.compact && selected > previous.selected && visible && center > window.innerHeight / 2) return;

    const animate = previous.compact && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    pin.scrollIntoView({ block: 'center', behavior: animate ? 'smooth' : 'instant' });
  }, [compact, selected]);

  function move(event, direction) {
    if (event.button !== 0) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    touchDirection.current = direction;
  }

  return (
    <section
      className={`map depth-map ${compact ? 'map-compact' : ''}`}
      ref={mapRef}
      aria-label="Bản đồ Đà Nẵng và Huế qua 12 tháng"
    >
      <div className="map-art" />
      {compact && chapters.map((chapter) => (
        <div key={chapter.name} className={`trail-chapter trail-chapter-${chapter.theme}`} style={{ bottom: `${chapter.bottom}%` }}>
          <span className="chapter-symbol"><Icon name={chapter.theme === 'pass' ? 'mountain' : chapter.theme === 'citadel' ? 'map' : 'spark'} size={20} /></span>
          <div><h2>{chapter.name}</h2><span>{chapter.detail}</span></div>
        </div>
      ))}
      <div className="world-viewport" ref={viewport} aria-hidden="true" />
      {!compact && <>
        <div className="map-grid" />
        <div className="map-tag"><Icon name="map" size={15} /> Đà Nẵng <span aria-hidden="true">↔</span> Huế</div>
        <div className="compass" aria-hidden="true"><span>B</span><Icon name="spark" size={29} /></div>
      </>}
      {!compact && unlocked >= 3 && <div className="bridge-glow" aria-hidden="true" />}
      {stage === 'loading' && <span className="map-loading" role="status">Đang tải bản đồ…</span>}
      {marks.map((stop, index) => {
        const marker = index < unlocked ? 'visited' : index === unlocked ? 'next-pin' : 'locked';
        return (
          <button
            type="button" className={`pin ${marker} ${index === selected ? 'active' : ''} ${compact && stop.x >= 52 ? 'pin-label-left' : ''}`}
            ref={index === selected ? activePin : undefined}
            style={{ left: `${stop.x}%`, top: `${stop.y}%` }} key={stop.id}
            onClick={() => onSelect(index)} disabled={!interactive || index > unlocked}
            aria-label={`Tháng ${stop.month} · ${stop.title}`}
            aria-current={index === selected ? 'step' : undefined}
          >
            <span className="pin-marker">{compact && index < unlocked
              ? <Icon name="check" size={22} />
              : compact && index > unlocked
                ? <Icon name="lock" size={17} />
                : String(stop.month).padStart(compact ? 2 : 1, '0')}</span>
            {compact && <span className="pin-caption" aria-hidden="true"><small>Tháng {stop.month}</small>{stop.title}</span>}
          </button>
        );
      })}
      {interactive && !compact && stage === 'ready' && (
        <div className="walk-controls" aria-label="Điều khiển mèo">
          {[[-1, 'Lùi'], [1, 'Tiến']].map(([direction, label]) => (
            <button type="button" key={direction}
              onPointerDown={(event) => move(event, direction)}
              onLostPointerCapture={() => { touchDirection.current = 0; }}
              onKeyDown={(event) => {
                if (event.key === 'Enter' || event.key === ' ') {
                  event.preventDefault();
                  touchDirection.current = direction;
                }
              }}
              onKeyUp={() => { touchDirection.current = 0; }}
              onBlur={() => { touchDirection.current = 0; }}
            ><Icon name="chevron" size={16} />{label}</button>
          ))}
          <span>← → / A D</span>
        </div>
      )}
      {children}
    </section>
  );
}
