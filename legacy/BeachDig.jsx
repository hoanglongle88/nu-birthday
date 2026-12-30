import React, { useEffect, useRef } from 'react';

const width = 360;
const height = 238;

export function BeachDig({ photo, found, tools, onDig, onProgress }) {
  const canvas = useRef(null);
  const pointer = useRef(null);
  const last = useRef(null);
  const passes = useRef(0);

  useEffect(() => {
    if (found) return;
    const ctx = canvas.current.getContext('2d', { willReadFrequently: true });
    const sand = ctx.createLinearGradient(0, 0, width, height);
    sand.addColorStop(0, '#cc9b7e');
    sand.addColorStop(1, '#986251');
    ctx.fillStyle = sand;
    ctx.fillRect(0, 0, width, height);
    for (let grain = 0; grain < 1200; grain += 1) {
      ctx.fillStyle = grain % 3 ? '#fff0c73c' : '#54392b60';
      ctx.fillRect(grain * 137 % width, grain * 91 % height, grain % 3 + 1, 1);
    }
    ctx.font = '600 19px system-ui';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#39232d';
    ctx.fillText('Vuốt để đào', width / 2, height / 2);
  }, [found]);

  useEffect(() => {
    if (found) return;
    tools.current = () => {
      const y = 31 + passes.current * 55;
      passes.current += 1;
      erase({ x: 0, y }, { x: width, y });
      progress();
    };
    return () => { tools.current = null; };
  });

  function coordinates(event) {
    const area = canvas.current.getBoundingClientRect();
    return {
      x: (event.clientX - area.left) * width / area.width,
      y: (event.clientY - area.top) * height / area.height,
    };
  }

  function erase(from, to) {
    const ctx = canvas.current.getContext('2d', { willReadFrequently: true });
    ctx.globalCompositeOperation = 'destination-out';
    ctx.lineWidth = 57;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(from.x, from.y);
    ctx.lineTo(to.x + 0.01, to.y);
    ctx.stroke();
  }

  function progress() {
    const rgba = canvas.current.getContext('2d', { willReadFrequently: true })
      .getImageData(0, 0, width, height).data;
    let cleared = 0;
    let total = 0;
    for (let y = 5; y < height; y += 10) {
      for (let x = 5; x < width; x += 10) {
        if (rgba[(y * width + x) * 4 + 3] < 128) cleared += 1;
        total += 1;
      }
    }
    const percent = Math.round(cleared / total * 100);
    onProgress(percent);
    if (percent >= 45) onDig();
  }

  function end(event) {
    if (pointer.current !== event.pointerId) return;
    pointer.current = null;
    last.current = null;
    progress();
  }

  return (
    <div className={`buried-photo ${found ? 'unearthed-photo' : ''}`}>
      <img src={photo.url} alt={photo.illustration ? 'Hình minh họa biển Mỹ Khê' : 'Ảnh kỷ niệm tháng 1'} draggable={false} />
      {!found && <canvas ref={canvas} width={width} height={height} aria-hidden="true"
        onPointerDown={(event) => {
          if (pointer.current !== null || event.button !== 0) return;
          pointer.current = event.pointerId;
          event.currentTarget.setPointerCapture(event.pointerId);
          last.current = coordinates(event);
          erase(last.current, last.current);
        }}
        onPointerMove={(event) => {
          if (event.pointerId !== pointer.current) return;
          const next = coordinates(event);
          erase(last.current, next);
          last.current = next;
        }}
        onPointerUp={end} onPointerCancel={end} />}
    </div>
  );
}
