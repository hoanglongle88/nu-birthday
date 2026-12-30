import React, { useEffect, useRef, useState } from 'react';
import { Icon } from './icons';
import { BeachDig } from './BeachDig';
import { beachStops, shellNear, surfAt, walkBeach } from './beach-layout';
import './beach-game.css';

const samplePhoto = `${import.meta.env.BASE_URL}danang-hue-map.jpg`;

export function BeachGame({ playlist, onFinish, onExit }) {
  const [stops] = useState(() => beachStops(playlist, samplePhoto));
  const [phase, setPhase] = useState('seek');
  const [active, setActive] = useState(-1);
  const [found, setFound] = useState([]);
  const [near, setNear] = useState(-1);
  const [lowTide, setLowTide] = useState(true);
  const [progress, setProgress] = useState(0);
  const [photoSettled, setPhotoSettled] = useState(false);
  const [fallback, setFallback] = useState(false);
  const dialog = useRef(null);
  const playfield = useRef(null);
  const canvas = useRef(null);
  const tools = useRef(null);
  const world = useRef({ position: 0.40, target: 0.40, elapsed: 0, facing: 1 });
  const latest = useRef({ phase, found });
  const pointer = useRef(null);

  useEffect(() => { latest.current = { phase, found }; }, [phase, found]);

  useEffect(() => {
    const element = dialog.current;
    element.showModal();
    return () => element.close();
  }, []);

  useEffect(() => {
    let scene;
    let closed = false;
    let frame;
    let lastTime;
    let lastNear = -1;
    let lastTide = true;
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');

    import('./beach-scene.js').then(({ createBeachScene }) => {
      if (!closed) scene = createBeachScene(canvas.current);
    }).catch(() => { if (!closed) setFallback(true); });

    function render(now) {
      if (closed || !playfield.current) return;
      const state = latest.current;
      const actor = world.current;
      const delta = Math.min(now - (lastTime ?? now), 50);
      lastTime = now;
      const previous = actor.position;
      if (state.phase === 'seek') {
        actor.elapsed += delta;
        actor.position = walkBeach(actor.position, actor.target, delta);
      }
      if (actor.position !== previous) actor.facing = Math.sign(actor.position - previous);

      const nearby = shellNear(stops, actor.position, state.found);
      const surf = surfAt(actor.elapsed, motion.matches);
      if (nearby !== lastNear) { lastNear = nearby; setNear(nearby); }
      if (surf.digging !== lastTide) { lastTide = surf.digging; setLowTide(surf.digging); }

      playfield.current.style.setProperty('--cat-x', `${actor.position * 100}%`);
      scene?.draw(motion.matches ? 0 : now, surf.reach, actor.position,
        !motion.matches && actor.position !== previous ? 1 : 0, actor.facing, state.phase === 'dig');
      frame = requestAnimationFrame(render);
    }

    frame = requestAnimationFrame(render);
    return () => {
      closed = true;
      cancelAnimationFrame(frame);
      scene?.destroy();
    };
  }, [stops]);

  useEffect(() => {
    if (phase !== 'found') return;
    const timer = window.setTimeout(() => setPhotoSettled(true), 360);
    return () => window.clearTimeout(timer);
  }, [phase]);

  const finish = phase === 'found' && found.length === stops.length;
  const leave = finish ? onFinish : onExit;

  function steer(event) {
    const rect = playfield.current.getBoundingClientRect();
    world.current.target = (event.clientX - rect.left) / rect.width;
  }

  function seekNearest() {
    let best = Infinity;
    for (const [index, stop] of stops.entries()) {
      const distance = Math.abs(stop.x - world.current.position);
      if (!found.includes(index) && distance < best) {
        best = distance;
        world.current.target = stop.x;
      }
    }
  }

  function beginDig() {
    const index = shellNear(stops, world.current.position, found);
    if (index < 0) {
      seekNearest();
      return;
    }
    if (!lowTide) return;
    world.current.target = stops[index].x;
    setProgress(0);
    setActive(index);
    setPhase('dig');
  }

  function foundPhoto() {
    setPhotoSettled(false);
    setFound((collected) => collected.includes(active) ? collected : [...collected, active]);
    setPhase('found');
  }

  return (
    <dialog ref={dialog} className="beach-screen" aria-labelledby="beach-title"
      onCancel={(event) => { event.preventDefault(); leave(); }}>
      <div className="beach-stage" ref={playfield}
        onKeyDown={(event) => {
          if (phase !== 'seek' || !['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
          event.preventDefault();
          const nudge = event.key === 'ArrowLeft' ? -0.11 : 0.11;
          world.current.target = Math.max(0.11, Math.min(0.89, world.current.target + nudge));
        }}>
        <div className="beach-landscape" aria-hidden="true" />
        <canvas ref={canvas} className="beach-render" aria-hidden="true" />
        {fallback && <span className="beach-cat-fallback" aria-hidden="true"><Icon name="paw" size={24} /></span>}
        <header className="beach-hud">
          <button type="button" className="beach-back" aria-label="Về bản đồ" onClick={leave}><Icon name="chevron" size={22} /></button>
          <div className="beach-place"><span>Tháng 01 · Đà Nẵng</span><h1 id="beach-title">Biển Mỹ Khê</h1></div>
          <span className="beach-count" aria-label={`Đã tìm thấy ${found.length} trên ${stops.length} kỷ niệm`}>
            <Icon name="image" size={18} /> {found.length}/{stops.length}
          </span>
        </header>

        {phase === 'seek' && <div className="beach-steer" aria-hidden="true"
          onPointerDown={(event) => {
            if (pointer.current !== null || event.button !== 0) return;
            pointer.current = event.pointerId;
            event.currentTarget.setPointerCapture(event.pointerId);
            steer(event);
          }}
          onPointerMove={(event) => { if (pointer.current === event.pointerId) steer(event); }}
          onLostPointerCapture={() => { pointer.current = null; }}
        />}

        {stops.map((spot, index) => {
          const complete = found.includes(index);
          return (
            <button key={index} className={`beach-shell ${near === index ? 'shell-near' : ''} ${complete ? 'shell-found' : ''}`}
              type="button" style={{ left: `${spot.x * 100}%` }}
              aria-label={complete ? `Đã tìm thấy kỷ niệm ${index + 1}` : `Dẫn mèo tới dấu sò ${index + 1}`}
              disabled={phase !== 'seek' || complete} onClick={() => { world.current.target = spot.x; }}>
              {complete ? <img src={spot.url} alt="" /> : <Icon name="shell" size={23} />}
            </button>
          );
        })}

        {active >= 0 && (
          <div className="beach-dig-site" style={{ '--shell-x': `${stops[active].x * 100}%` }} key={active}>
            <BeachDig photo={stops[active]} found={phase === 'found'} tools={tools}
              onDig={foundPhoto} onProgress={setProgress} />
          </div>
        )}

        <footer className="beach-controls">
          {phase === 'seek' && <>
            <p role="status">
              {near < 0 ? 'Kéo ngang trên cát hoặc chạm một dấu sò để dẫn mèo tới.' :
                lowTide ? 'Sóng vừa rút. Đào ở dấu sò cạnh mèo nhé.' : 'Sóng đang lên. Chờ nước rút rồi đào nhé.'}
            </p>
            <button className="beach-action" type="button" onClick={beginDig} disabled={near >= 0 && !lowTide}>
              <Icon name={near < 0 ? 'paw' : 'shell'} size={20} />
              {near < 0 ? 'Tới dấu sò' : lowTide ? 'Đào ở đây' : 'Chờ sóng rút'}
            </button>
          </>}
          {phase === 'dig' && <>
            <p role="status">Vuốt trên lớp cát để lộ ảnh · {progress}%</p>
            <button className="beach-action" type="button" onClick={() => tools.current?.()}>
              <Icon name="shell" size={20} /> Gạt thêm cát
            </button>
          </>}
          {phase === 'found' && <>
            <p role="status">{finish ? 'Đã tìm đủ kỷ niệm ở Mỹ Khê.' : 'Một kỷ niệm vừa trồi lên khỏi cát.'}</p>
            <button className="beach-action" type="button" disabled={!photoSettled} onClick={finish ? onFinish : () => {
              setActive(-1);
              setPhase('seek');
            }}>
              {finish ? 'Về bản đồ' : 'Tìm dấu sò khác'} <Icon name="arrow" size={20} />
            </button>
          </>}
        </footer>
      </div>
    </dialog>
  );
}
