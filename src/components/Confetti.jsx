import React, { useEffect, useRef } from 'react';

const colors = ['#ffd894', '#ff9db5', '#7fd8cf', '#fff1cf', '#b79bff', '#ffb07a'];
const shapes = ['rect', 'rect', 'circle', 'heart', 'rect', 'strip'];

function createParticles(width, height) {
  const pieces = [];
  const perCannon = Math.round(Math.min(80, Math.max(45, width / 9)));
  for (const side of [-1, 1]) {
    const cannonX = width / 2 + side * width * 0.44;
    for (let index = 0; index < perCannon; index += 1) {
      // Both cannons sit at the bottom corners and fire up and towards the centre.
      const angle = -Math.PI / 2 - side * (0.26 + Math.random() * 0.58);
      const speed = height * (0.85 + Math.random() * 0.85);
      pieces.push({
        x: cannonX + (Math.random() - 0.5) * 18,
        y: height + 12,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size: 5 + Math.random() * 7,
        color: colors[(Math.random() * colors.length) | 0],
        shape: shapes[(Math.random() * shapes.length) | 0],
        rot: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * 12,
        life: 2.4 + Math.random() * 1.1,
        sway: Math.random() * Math.PI * 2,
      });
    }
  }
  return pieces;
}

function drawHeart(ctx, size) {
  ctx.beginPath();
  ctx.moveTo(0, size * 0.6);
  ctx.bezierCurveTo(-size * 1.2, -size * 0.2, -size * 0.6, -size, 0, -size * 0.35);
  ctx.bezierCurveTo(size * 0.6, -size, size * 1.2, -size * 0.2, 0, size * 0.6);
  ctx.fill();
}

function drawPiece(ctx, piece) {
  ctx.fillStyle = piece.color;
  ctx.save();
  ctx.translate(piece.x, piece.y);
  ctx.rotate(piece.rot);
  if (piece.shape === 'circle') {
    ctx.beginPath();
    ctx.arc(0, 0, piece.size * 0.42, 0, Math.PI * 2);
    ctx.fill();
  } else if (piece.shape === 'heart') {
    drawHeart(ctx, piece.size * 0.8);
  } else if (piece.shape === 'strip') {
    ctx.fillRect(-piece.size * 0.25, -piece.size * 1.2, piece.size * 0.5, piece.size * 2.4);
  } else {
    ctx.fillRect(-piece.size * 0.6, -piece.size * 0.38, piece.size * 1.2, piece.size * 0.76);
  }
  ctx.restore();
}

// Full-screen paper confetti cannons; increment `burst` to fire again.
export function Confetti({ burst }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    if (!burst) return undefined;
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return undefined;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let width = window.innerWidth;
    let height = window.innerHeight;
    function resize() {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
    }
    resize();
    window.addEventListener('resize', resize);

    let pieces = createParticles(width, height);
    let elapsed = 0;
    let previous = performance.now();
    let frameId;

    function tick(now) {
      const dt = Math.min(0.033, (now - previous) / 1000);
      previous = now;
      elapsed += dt;
      const gravity = height * 1.7;
      for (const piece of pieces) {
        piece.vy += gravity * dt;
        piece.vx *= 1 - 0.55 * dt;
        piece.vy *= 1 - 0.12 * dt;
        piece.vx += Math.sin(piece.sway + elapsed * 5) * 26 * dt;
        piece.x += piece.vx * dt;
        piece.y += piece.vy * dt;
        piece.rot += piece.spin * dt;
        piece.life -= dt;
      }
      pieces = pieces.filter((piece) => piece.life > 0 && piece.y < height + 60);

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);
      for (const piece of pieces) {
        ctx.globalAlpha = Math.min(1, piece.life / 0.55);
        drawPiece(ctx, piece);
      }
      ctx.globalAlpha = 1;

      if (pieces.length) frameId = requestAnimationFrame(tick);
    }
    frameId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener('resize', resize);
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    };
  }, [burst]);

  if (!burst) return null;
  return <canvas ref={canvasRef} className="runner-confetti" aria-hidden="true" />;
}
