import React, { useEffect, useRef, useState } from 'react';
import { Icon } from './icons';
import { canHangPhoto, isAligned } from './photo-game';
import './photo-game.css';

const mapArt = `${import.meta.env.BASE_URL}danang-hue-map.jpg`;
function PhotoSlice({ src, column, columns, row = 0, rows = 1 }) {
  return <img alt="" draggable={false} src={src} className="photo-slice" style={{
    width: `${columns * 100}%`, height: `${rows * 100}%`,
    left: `${-column * 100}%`, top: `${-row * 100}%`,
  }} />;
}

function TimingGame({ photo, done, finish }) {
  const [placed, setPlaced] = useState(0);
  const [misses, setMisses] = useState(0);
  const target = useRef(null);
  const moving = useRef(null);

  function catchPiece() {
    const prefersStill = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!prefersStill && !isAligned(moving.current.getBoundingClientRect(), target.current.getBoundingClientRect(), Math.min(0.9, 0.46 + misses * 0.14))) {
      setMisses((count) => count + 1);
      return;
    }
    setMisses(0);
    setPlaced(placed + 1);
    if (placed === 2) finish();
  }

  return (
    <>
      <div className={`photo-playfield timing-field ${done ? 'timing-complete' : ''}`} aria-label="Ảnh kỷ niệm chia làm ba mảnh">
        <div className="timing-grid">
          {[0, 1, 2].map((column) => (
            <div key={column} ref={column === placed ? target : null}
              className={`timing-slot ${column < placed ? 'piece-placed' : ''} ${column === placed ? 'timing-target' : ''}`}>
              {column < placed ? <PhotoSlice src={photo} column={column} columns={3} /> : <span aria-hidden="true">{column + 1}</span>}
            </div>
          ))}
        </div>
        {!done && (
          <div className="timing-moving" ref={moving} key={placed} aria-hidden="true">
            <PhotoSlice src={photo} column={placed} columns={3} />
          </div>
        )}
      </div>
      {!done && <div className="photo-game-controls">
        <span role="status">{misses > 0 ? 'Thử lại, ô sáng đang chờ em.' : `${placed} / 3 mảnh đã khớp`}</span>
        <button type="button" className="game-button" onClick={catchPiece}>Đặt mảnh ảnh</button>
      </div>}
    </>
  );
}

const doorCards = [
  { pair: 0, column: 0 }, { pair: 1, column: 1 },
  { pair: 1, column: 0 }, { pair: 0, column: 1 },
];

function MatchGame({ photo, secondPhoto, done, finish }) {
  const [opened, setOpened] = useState([]);
  const [matched, setMatched] = useState([]);
  const timeout = useRef(null);
  useEffect(() => () => window.clearTimeout(timeout.current), []);

  function openDoor(index) {
    if (opened.length >= 2 || opened.includes(index) || matched.includes(doorCards[index].pair)) return;
    if (opened.length === 0) {
      setOpened([index]);
      return;
    }
    const pair = doorCards[index].pair;
    if (doorCards[opened[0]].pair === pair) {
      setMatched([...matched, pair]);
      setOpened([]);
      if (matched.length === 1) finish();
    } else {
      setOpened([...opened, index]);
      timeout.current = window.setTimeout(() => setOpened([]), 800);
    }
  }

  return (
    <>
      {done ? <div className="photo-playfield match-reveal">
        <img className="game-full-photo" src={photo} alt="Ảnh kỷ niệm đã ghép trong cánh cửa Đại Nội" />
        {secondPhoto && <img className="game-full-photo" src={secondPhoto} alt="Ảnh kỷ niệm thứ hai đã ghép" />}
      </div> : <div className="door-grid">
        {doorCards.map(({ pair, column }, index) => {
          const found = matched.includes(pair);
          const visible = found || opened.includes(index);
          return (
            <button key={index} type="button" className={`photo-door ${visible ? 'door-open' : ''} ${found ? 'door-match' : ''}`}
              aria-label={visible ? `Cửa ${index + 1} · Cặp ${pair + 1}` : `Mở cửa ${index + 1}`}
              disabled={found || opened.length >= 2} onClick={() => openDoor(index)}>
              {visible ? <>
                <PhotoSlice src={pair === 1 && secondPhoto ? secondPhoto : photo}
                  columns={2} column={column} rows={secondPhoto ? 1 : 2} row={secondPhoto ? 0 : pair} />
                <span className="door-pair">Cặp {pair + 1}</span>
              </> : <><Icon name="spark" size={23} /><span>{index + 1}</span></>}
            </button>
          );
        })}
      </div>}
      {!done && <p className="photo-game-progress" role="status">{matched.length} / 2 cặp đã ghép</p>}
    </>
  );
}

function HangGame({ photo, done, finish }) {
  const board = useRef(null);
  const wire = useRef(null);
  const pointer = useRef(null);
  const [position, setPosition] = useState(null);

  function placePointer(event) {
    const area = board.current.getBoundingClientRect();
    setPosition({ x: event.clientX - area.left, y: event.clientY - area.top });
  }

  function release(event) {
    if (pointer.current !== event.pointerId) return;
    pointer.current = null;
    setPosition(null);
    if (event.type === 'pointerup' && canHangPhoto(event.clientX, event.clientY, wire.current.getBoundingClientRect())) finish();
  }

  return (
    <>
      <div className={`photo-playfield hang-field ${done ? 'string-lit' : ''}`} ref={board}
        onPointerMove={(event) => { if (event.pointerId === pointer.current) placePointer(event); }}
        onPointerUp={release} onPointerCancel={release} onLostPointerCapture={release}>
        <div className="wire-drop" ref={wire} aria-hidden="true"><span>{done ? '★' : 'Kéo ảnh tới dây đèn'}</span></div>
        <button className={`hanging-photo ${position ? 'is-dragging' : ''}`} type="button"
          aria-label="Treo tấm ảnh cuối lên dây" disabled={done}
          style={position ? { left: position.x, top: position.y } : undefined}
          onClick={(event) => { if (event.detail === 0) finish(); }}
          onPointerDown={(event) => {
            if (pointer.current !== null || event.button !== 0) return;
            event.preventDefault();
            pointer.current = event.pointerId;
            board.current.setPointerCapture(event.pointerId);
            placePointer(event);
          }}>
          <img src={photo} alt="" draggable={false} />
        </button>
      </div>
      {!done && <div className="photo-game-controls">
        <span>Đưa ảnh lên dây để bật đèn.</span>
        <button type="button" className="game-button" onClick={finish}>Treo ảnh</button>
      </div>}
    </>
  );
}

function OddGame({ photo, done, finish }) {
  const [odd] = useState(() => Math.floor(Math.random() * 3));
  const [guess, setGuess] = useState(null);

  return (
    <>
      {done ? <div className="photo-playfield odd-reveal"><img className="game-full-photo" src={photo} alt="Tấm ảnh có dấu chân mèo" /></div> : (
        <div className="odd-grid">
          {[0, 1, 2].map((index) => (
            <button key={index} type="button" className={`odd-photo ${guess === index ? 'odd-checked' : ''}`}
              aria-label={`Ảnh ${index + 1}${index === odd ? ', có dấu chân mèo' : ''}`}
              onClick={() => index === odd ? finish() : setGuess(index)}>
              <img src={photo} alt="" draggable={false} />
              {index === odd && <span className="odd-paw"><Icon name="paw" size={18} /></span>}
              <span className="odd-number">{index + 1}</span>
            </button>
          ))}
        </div>
      )}
      {!done && guess !== null && <p className="photo-game-progress" role="status">Dấu chân còn ở khung khác. Em thử nhìn lại nhé.</p>}
    </>
  );
}

function ChoiceGame({ photo, secondPhoto, done, finish }) {
  const [choice, setChoice] = useState(0);
  const options = [photo, secondPhoto ?? photo];
  const labels = secondPhoto ? ['Ảnh đầu', 'Ảnh tiếp theo'] : ['Nhìn trọn khung', 'Nhìn gần hơn'];

  if (done) return <div className={`photo-playfield choice-result ${!secondPhoto && choice === 1 ? 'choice-close' : ''}`}>
    <img className="game-full-photo" src={options[choice]} alt={labels[choice]} />
  </div>;

  return <div className="choice-grid">
    {options.map((url, index) => (
      <button type="button" className={`choice-photo ${!secondPhoto && index === 1 ? 'choice-close' : ''}`}
        key={index} onClick={() => { setChoice(index); finish(); }}>
        <span className="choice-frame"><img src={url} alt="" draggable={false} /></span>
        <span>{labels[index]}</span>
      </button>
    ))}
  </div>;
}

function LensGame({ photo, challenge, done, finish }) {
  const [value, setValue] = useState(16);
  const [tried, setTried] = useState(false);
  const aligned = Math.abs(value - challenge.target) <= 8;
  const mirror = challenge.label === 'Xoay gương';

  return (
    <>
      <div className={`photo-playfield lens-field ${mirror ? 'mirror-field' : 'camera-field'} ${done ? 'lens-done' : ''}`}
        style={{ '--lens': `${value}%`, '--target': `${challenge.target}%` }}>
        <img className="game-full-photo" src={photo} alt="Ảnh kỷ niệm đang được căn chỉnh" draggable={false} />
        {!done && <div className="lens-guides" aria-hidden="true"><span /><i /></div>}
      </div>
      {!done && <>
        <label className="lens-input">
          {challenge.label}
          <input type="range" min="0" max="100" value={value} onChange={(event) => setValue(Number(event.target.value))} />
        </label>
        <div className="photo-game-controls">
          <span role="status">{aligned ? 'Đã khớp hai dấu ngắm' : tried ? 'Kéo gần dấu vàng thêm một chút' : 'Đưa dấu trắng tới dấu vàng'}</span>
          <button type="button" className="game-button" onClick={() => aligned ? finish() : setTried(true)}>{challenge.action}</button>
        </div>
      </>}
    </>
  );
}

const trailIcons = { buoy: 'ticket', bridge: 'lantern', river: 'heart', stars: 'spark' };

function TrailGame({ photo, challenge, done, finish }) {
  const [count, setCount] = useState(0);
  const [missed, setMissed] = useState(false);

  function touchPoint(index) {
    if (index !== count) {
      setMissed(true);
      return;
    }
    setMissed(false);
    setCount(count + 1);
    if (count === 2) finish();
  }

  return (
    <>
      <div className={`photo-playfield trail-field trail-${challenge.trail} ${done ? 'trail-done' : ''}`}>
        <img className="game-full-photo" src={photo} alt="Ảnh kỷ niệm trong cảnh" draggable={false} />
        {!done && <>
          <div className="trail-slices" aria-hidden="true">
            {[0, 1, 2].map((index) => <div key={index} className={index < count ? 'trail-slice-lit' : ''} />)}
          </div>
          {challenge.track.map(([x, y], index) => (
            <button key={index} type="button" className={`trail-point ${index === count ? 'trail-next' : ''} ${index < count ? 'trail-lit' : ''}`}
              style={{ left: `${x}%`, top: `${y}%` }}
              aria-label={`Điểm ${index + 1}`} onClick={() => touchPoint(index)} disabled={index < count}>
              <Icon name={trailIcons[challenge.trail]} size={20} /><span>{index + 1}</span>
            </button>
          ))}
        </>}
      </div>
      {!done && <p className="photo-game-progress" role="status">{missed ? `Chạm điểm ${count + 1} trước nhé.` : `${count} / 3 điểm đã mở`}</p>}
    </>
  );
}

const gameViews = {
  timing: TimingGame, match: MatchGame, hang: HangGame,
  odd: OddGame, choice: ChoiceGame, lens: LensGame, trail: TrailGame,
};

export function PhotoGame({ stop, challenge, playlist, onFinish, onExit }) {
  const [done, setDone] = useState(false);
  const dialog = useRef(null);
  const continueButton = useRef(null);
  const Game = gameViews[challenge.game];
  const leave = done ? onFinish : onExit;

  useEffect(() => {
    const element = dialog.current;
    element.showModal();
    return () => element.close();
  }, []);

  useEffect(() => {
    if (done) continueButton.current?.focus({ preventScroll: true });
  }, [done]);

  return (
    <dialog ref={dialog} className={`memory-sheet photo-game game-${challenge.game}`}
      data-region={stop.month <= 5 ? 'coast' : stop.month <= 7 ? 'pass' : 'hue'}
      aria-labelledby="photo-game-title" onCancel={(event) => { event.preventDefault(); leave(); }}>
      <article className="memory-content">
        <div className="photo-game-top">
          <div className="photo-game-place"><Icon name={stop.icon} size={17} /> Tháng {stop.month} · {stop.title}</div>
          <button className="game-icon-button" type="button" onClick={leave} aria-label={done && challenge.game === 'hang' ? 'Mở lời chúc' : 'Về bản đồ'}><Icon name="close" /></button>
        </div>
        <h2 id="photo-game-title">{challenge.title}</h2>
        <p className="photo-game-hint">{challenge.hint}</p>
        <div className="mobile-play-area">
          <Game challenge={challenge} photo={playlist[0]?.url ?? mapArt} secondPhoto={playlist[1]?.url}
            done={done} finish={() => setDone(true)} />
        </div>
        {done && (
          <button className="game-button photo-game-next" type="button" ref={continueButton} onClick={onFinish}>
            {challenge.game === 'hang' ? 'Mở lời chúc' : 'Về bản đồ'} <Icon name={challenge.game === 'hang' ? 'gift' : 'arrow'} size={18} />
          </button>
        )}
      </article>
    </dialog>
  );
}
