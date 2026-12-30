import React, { useEffect, useRef, useState } from 'react';
import { Icon } from './icons';
import { MusicButton } from './MusicButton';
import { RunnerArchive } from './RunnerArchive';
import { RunnerControls } from './RunnerControls';
import { RunnerPanel } from './RunnerPanel';
import { StageReview } from './StageReview';
import { setSfxMuted, sfx } from '../audio/sfx';
import { useRunnerMusic } from '../audio/useRunnerMusic';
import { itemNames } from '../game/items';
import { advanceRunner, initialRun, makeRunnerLevels, runnerAction, upcomingTrial } from '../game/runner';
import { runnerWorlds } from '../game/runner-world';
import '../styles/runner.css';

const storageKey = 'nu-birthday-2026-runner';

function readProgress() {
  try { return JSON.parse(window.localStorage.getItem(storageKey)); }
  catch { return null; }
}

function saveProgress({ checkpoint, collected, phase, stage }) {
  const reviewStage = phase === 'review' ? stage : null;
  try { window.localStorage.setItem(storageKey, JSON.stringify({ checkpoint, collected, reviewStage })); }
  catch { /* The run remains playable when storage is unavailable. */ }
}

function artwork(world) {
  return `${import.meta.env.BASE_URL}${world.artwork}`;
}

export function BeachRunner({ photosByMonth, musicUrl, birthdayMusicUrl, preview = false, onExit }) {
  const [levels] = useState(() => makeRunnerLevels(photosByMonth));
  const [items] = useState(() => new Map((preview ? levels.slice(0, 1) : levels)
    .flatMap(({ loot }) => loot.map((item) => [item.id, item]))));
  const [hud, setHud] = useState(() => initialRun(readProgress(), preview, levels));
  const [reveal, setReveal] = useState(null);
  const [loaded, setLoaded] = useState(false);
  const [unavailable, setUnavailable] = useState(false);
  const [archive, setArchive] = useState(false);
  const music = useRunnerMusic({ phase: hud.phase, preview, gameplayUrl: musicUrl, birthdayUrl: birthdayMusicUrl });
  useEffect(() => { setSfxMuted(music.muted); }, [music.muted]);
  const canvas = useRef(null);
  const landscape = useRef(null);
  const live = useRef(hud);
  const hidePhoto = useRef(null);

  useEffect(() => {
    let scene;
    let disposed = false;
    let frameId;
    let previous;
    let drawnAt = 0;
    let lastCue = null;
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');

    function frame(time) {
      if (disposed || !landscape.current) return;
      const run = live.current;
      const next = advanceRunner(run, (time - (previous ?? time)) / 1000, levels);
      previous = time;
      live.current = next;
      if (run.collected !== next.collected && next.latest !== null) {
        clearTimeout(hidePhoto.current);
        setReveal({ id: next.latest, stage: run.stage });
        hidePhoto.current = window.setTimeout(() => setReveal(null), 2400);
        sfx.collect();
      }
      if (next.lives < run.lives) sfx.hit();
      if (next.trialsWon > run.trialsWon) sfx.trial();
      if (run.phase !== next.phase) {
        if (next.phase === 'review') sfx.pass();
        else if (next.phase === 'failed') sfx.fail();
      }
      if (!preview && (run.collected !== next.collected || run.checkpoint !== next.checkpoint
        || (next.phase === 'review' && run.phase !== next.phase))) saveProgress(next);
      const cue = upcomingTrial(next, levels);
      if (run.phase !== next.phase || run.stage !== next.stage || run.lives !== next.lives
        || run.collected !== next.collected || run.trialsWon !== next.trialsWon || lastCue !== cue) setHud(next);
      lastCue = cue;

      const chapter = levels[next.stage];
      landscape.current.style.setProperty('--run-progress', `${next.distance / chapter.length * 100}%`);
      if (next.phase === 'running' || time - drawnAt > 52) {
        scene?.draw(next, time, motion.matches);
        drawnAt = time;
      }
      frameId = requestAnimationFrame(frame);
    }

    import('../scene/createRunnerScene.js').then(async ({ createRunnerScene }) => {
      if (disposed) return;
      const engine = await createRunnerScene(canvas.current, levels);
      if (disposed) {
        engine.destroy();
        return;
      }
      scene = engine;
      scene.draw(live.current, 0, motion.matches);
      setLoaded(true);
      frameId = requestAnimationFrame(frame);
    }).catch(() => { if (!disposed) setUnavailable(true); });

    function pauseIfHidden() {
      if (document.visibilityState !== 'hidden') {
        music.resumeAfterHidden(live.current.phase);
        return;
      }
      music.pauseForHidden();
      const paused = runnerAction(live.current, 'pause');
      live.current = paused;
      setHud(paused);
    }
    document.addEventListener('visibilitychange', pauseIfHidden);

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(hidePhoto.current);
      document.removeEventListener('visibilitychange', pauseIfHidden);
      scene?.destroy();
    };
  }, [levels, preview]);

  useEffect(() => {
    if (hud.phase === 'running') landscape.current?.focus({ preventScroll: true });
  }, [hud.phase]);

  useEffect(() => {
    const nextWorld = runnerWorlds[hud.stage + 1];
    if (preview || !nextWorld) return;
    const nextBackdrop = new Image();
    nextBackdrop.fetchPriority = 'low';
    nextBackdrop.src = artwork(nextWorld);
  }, [hud.stage, preview]);

  function act(action, index) {
    const run = live.current;
    const next = runnerAction(run, action, index, levels);
    live.current = next;
    if (action === 'start' || action === 'continue') {
      clearTimeout(hidePhoto.current);
      setReveal(null);
      setArchive(false);
    }
    if (action === 'start' || run.phase !== next.phase) {
      if (!preview && run.phase === 'review') saveProgress(next);
      if (run.phase !== next.phase && next.phase === 'finished') sfx.finish();
      music.enterPhase(next.phase);
      setHud(next);
    }
  }

  function showArchive() {
    act('pause');
    music.stopBirthday();
    setArchive(true);
  }

  function resetProgress() {
    try { window.localStorage.removeItem(storageKey); }
    catch { /* Progress still resets for this session. */ }
    const fresh = initialRun(null, preview, levels);
    live.current = fresh;
    clearTimeout(hidePhoto.current);
    setReveal(null);
    setArchive(false);
    music.enterPhase(fresh.phase);
    setHud(fresh);
  }

  function resume() {
    if (paused) act('resume');
    else act('start', finished ? 0 : undefined);
  }

  const running = hud.phase === 'running';
  const checkpoint = hud.phase === 'checkpoint';
  const crossing = hud.phase === 'crossing';
  const reviewing = hud.phase === 'review';
  const finished = hud.phase === 'finished';
  const birthdayCard = finished && !preview && Boolean(birthdayMusicUrl);
  const ready = hud.phase === 'ready';
  const paused = hud.phase === 'paused';
  const stage = levels[hud.stage];
  const world = runnerWorlds[hud.stage];
  const total = items.size;
  const cue = upcomingTrial(hud, levels);
  const reward = reveal ? items.get(reveal.id) : null;
  const rewardStage = reveal ? levels[reveal.stage] : null;
  const finalPhotos = finished && !preview ? photosByMonth.get(12) ?? [] : [];

  return (
    <main className="runner-screen" aria-labelledby="runner-title"
      onKeyDown={(event) => {
        if (event.key === 'Escape') {
          if (reviewing) return;
          if (archive) setArchive(false);
          else if (running || checkpoint || crossing) act('pause');
          else if (paused) act('resume');
          else if (preview) onExit();
          return;
        }
        const action = { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'jump', ArrowDown: 'slide' }[event.key];
        if (!running || !action || event.repeat) return;
        event.preventDefault();
        act(action);
      }}>
      <div ref={landscape} className="runner-view" tabIndex={-1}
        data-stage={stage.month} data-region={stage.region} data-scenery={world.id} data-mode={hud.phase}
        style={{ '--runner-fog': world.fog }}>
        <div className="runner-landscape" aria-hidden="true">
          <img src={artwork(world)} alt="" decoding="async" fetchPriority="high" />
        </div>
        <canvas ref={canvas} className="runner-render" aria-hidden="true" />
        <div className={`runner-curtain ${crossing ? 'runner-curtain-closed' : ''}`} aria-hidden="true" />

        <header className="runner-hud">
          <button className="runner-circle" type="button" onClick={showArchive} aria-label="Danh sách các chặng"><Icon name="map" size={21} /></button>
          <div className="runner-contact">
            <span>Tháng {String(stage.month).padStart(2, '0')} · {stage.area}</span>
            <h1 id="runner-title">{stage.title}</h1>
          </div>
          <div className="runner-hearts" aria-label={`Còn ${hud.lives} trên 3 tim`}>
            {[1, 2, 3].map((heart) => <span key={heart} className={heart <= hud.lives ? 'runner-live-heart' : ''}><Icon name="heart" size={17} /></span>)}
          </div>
          <div className="runner-meter" aria-hidden="true"><span /></div>
        </header>

        {musicUrl && (
          <audio ref={music.gameplayRef} src={musicUrl} loop muted={music.muted} preload="none" {...music.gameplayEvents} />
        )}
        {music.hasBirthday && (
          <audio ref={music.birthdayRef} src={birthdayMusicUrl} muted={music.muted} preload="auto" {...music.birthdayEvents} />
        )}
        {!reviewing && (musicUrl || birthdayCard) && (
          <MusicButton className="runner-music-hud" muted={music.muted}
            needsPlay={birthdayCard && !music.muted && !music.birthdayPlaying} onClick={music.toggle} />
        )}

        {total > 0 && <div className="runner-score" aria-label={`${hud.collected.length} trên ${total} kỷ niệm`}>
          <Icon name="shell" size={16} /> {hud.collected.length}/{total} <span>kỷ niệm</span>
        </div>}

        {cue && <div className={cue.warning ? 'runner-trial runner-traffic-warning' : 'runner-trial'} role="status" key={cue.id}>
          <small>{cue.warning ?? `Thử thách ${cue.number}/${stage.trials.length}`}</small>
          <strong>{['Làn trái', 'Làn giữa', 'Làn phải'][cue.lane + 1]}{cue.kind === 'jump' ? ' · Nhảy' : cue.kind === 'slide' ? ' · Trượt' : ''}</strong>
        </div>}

        {running && <RunnerControls onAction={act} />}

        {!reviewing && reward && rewardStage && <figure className="runner-reveal" key={reward.id}>
          <img src={reward.photo.url} alt={`Kỷ niệm tháng ${rewardStage.month}`} />
          <figcaption><Icon name={reward.kind} size={13} /> {itemNames[reward.kind]}</figcaption>
        </figure>}

        {checkpoint && (
          <div className="runner-checkpoint" role="status">
            <span>Tháng {stage.month}</span><h2>{stage.title}</h2>
          </div>
        )}

        {reviewing && (
          <StageReview stage={stage} collected={hud.collected}
            actionLabel={preview ? 'Xem kết quả' : hud.stage === levels.length - 1 ? 'Mở lời chúc sinh nhật' : 'Sang chặng tiếp'}
            musicControl={musicUrl && <MusicButton className="runner-review-music" muted={music.muted}
              needsPlay={!music.muted && !music.gameplayPlaying} onClick={music.toggle} />}
            onContinue={() => act('continue')} />
        )}

        {!running && !checkpoint && !crossing && !reviewing && (
          <RunnerPanel phase={hud.phase} preview={preview} unavailable={unavailable} loaded={loaded}
            stage={stage} checkpoint={hud.checkpoint} finalPhotos={finalPhotos} total={total}
            collected={hud.collected.length} trialsWon={hud.trialsWon}
            onResume={resume} onExit={onExit} onArchive={showArchive} />
        )}
        {archive && <RunnerArchive run={hud} levels={levels} total={total} photosByMonth={photosByMonth} onClose={() => setArchive(false)}
          onReset={resetProgress} onStart={(index) => { if (loaded) act('start', index); }} />}
      </div>
    </main>
  );
}
