'use client';

import { useEffect, useRef } from 'react';

const WIDTH = 340;
const HEIGHT = 190;
const RADIUS = 3.4;

const FOUR = '00010 00110 01010 10010 11111 00010 00010'.split(' ');
const ZERO = '01110 10001 10001 10001 10001 10001 01110'.split(' ');

// Each lit cell of the number is a 2 by 2 block of dots, 10 units apart.
const DOTS = FOUR.flatMap((four, row) =>
  [...`${four}0${ZERO[row]}0${four}`].flatMap((lit, col) =>
    lit === '1'
      ? [0, 1, 2, 3].map((k) => ({
          x: col * 20 + (k % 2) * 10 + 5,
          y: row * 20 + (k >> 1) * 10 + 30,
        }))
      : []
  )
);

// The spring values are per 1/60s step, so physics always runs at that rate.
const STEP = 1 / 60;
// Slow frames catch up, so the sweep still ends on time on a slow device.
const MAX_LAG = 1;
const REACH = 48;
const PUSH = 3;
const SPRING = 0.04;
const DAMPING = 0.86;
const MOVED = 5;
const REST = 0.1;

// One right-to-left pass. With about a second to settle, all movement ends
// inside the 5 seconds WCAG 2.2.2 allows without a pause control.
const SWEEP_SECONDS = 3.7;

function sweepPosition(seconds: number) {
  const t = seconds + 3.39;
  return {
    x: WIDTH / 2 + 190 * Math.sin(t * 0.6),
    y: HEIGHT / 2 + 40 * Math.sin(t * 1.1),
  };
}

function animate(svg: SVGSVGElement) {
  const circles = svg.querySelectorAll('circle');
  const dots = DOTS.map((home, i) => ({
    ...home,
    el: circles[i],
    ox: 0,
    oy: 0,
    vx: 0,
    vy: 0,
    prevX: 0,
    prevY: 0,
  }));
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)');
  let pointer: { x: number; y: number } | null = null;
  let onScreen = false;
  let clock = 0;
  let lag = 0;
  let last: number | null = null;
  let frame = 0;

  function step() {
    const at = pointer ?? (clock < SWEEP_SECONDS ? sweepPosition(clock) : null);
    clock += STEP;
    for (const dot of dots) {
      let ax = -dot.ox * SPRING;
      let ay = -dot.oy * SPRING;
      if (at) {
        const dx = dot.x + dot.ox - at.x;
        const dy = dot.y + dot.oy - at.y;
        const distance = Math.hypot(dx, dy) || 0.01;
        const push = Math.max(0, 1 - distance / REACH) * PUSH;
        ax += (dx / distance) * push;
        ay += (dy / distance) * push;
      }
      dot.vx = (dot.vx + ax) * DAMPING;
      dot.vy = (dot.vy + ay) * DAMPING;
      dot.prevX = dot.ox;
      dot.prevY = dot.oy;
      dot.ox += dot.vx;
      dot.oy += dot.vy;
    }
  }

  // Drawing between the last two steps keeps it smooth at any refresh rate.
  function draw(blend: number) {
    for (const dot of dots) {
      const ox = dot.prevX + (dot.ox - dot.prevX) * blend;
      const oy = dot.prevY + (dot.oy - dot.prevY) * blend;
      dot.el.setAttribute('cx', (dot.x + ox).toFixed(2));
      dot.el.setAttribute('cy', (dot.y + oy).toFixed(2));
      dot.el.toggleAttribute('data-moved', Math.hypot(ox, oy) > MOVED);
    }
  }

  function goHome() {
    for (const dot of dots) {
      dot.ox = dot.oy = dot.vx = dot.vy = dot.prevX = dot.prevY = 0;
    }
    draw(1);
  }

  function atRest() {
    return (
      !pointer &&
      clock >= SWEEP_SECONDS &&
      dots.every(
        (dot) =>
          Math.hypot(dot.ox, dot.oy) < REST && Math.hypot(dot.vx, dot.vy) < REST
      )
    );
  }

  function tick(now: number) {
    frame = 0;
    lag += Math.min(MAX_LAG, (now - (last ?? now)) / 1000);
    last = now;
    while (lag >= STEP) {
      step();
      lag -= STEP;
    }
    if (atRest()) {
      goHome();
      return;
    }
    draw(lag / STEP);
    frame = requestAnimationFrame(tick);
  }

  function stop() {
    cancelAnimationFrame(frame);
    frame = 0;
  }

  function update() {
    if (!onScreen || document.hidden || calm.matches) {
      stop();
    } else if (!frame) {
      last = null;
      frame = requestAnimationFrame(tick);
    }
  }

  function onPointer(event: PointerEvent) {
    const box = svg.getBoundingClientRect();
    pointer = {
      x: ((event.clientX - box.left) / box.width) * WIDTH,
      y: ((event.clientY - box.top) / box.height) * HEIGHT,
    };
    update();
  }

  function onPointerLeave() {
    pointer = null;
  }

  function onCalmChange() {
    if (calm.matches) goHome();
    update();
  }

  const observer = new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting;
    update();
  });

  observer.observe(svg);
  svg.addEventListener('pointerdown', onPointer);
  svg.addEventListener('pointermove', onPointer);
  svg.addEventListener('pointerleave', onPointerLeave);
  document.addEventListener('visibilitychange', update);
  calm.addEventListener('change', onCalmChange);

  return () => {
    stop();
    goHome();
    observer.disconnect();
    svg.removeEventListener('pointerdown', onPointer);
    svg.removeEventListener('pointermove', onPointer);
    svg.removeEventListener('pointerleave', onPointerLeave);
    document.removeEventListener('visibilitychange', update);
    calm.removeEventListener('change', onCalmChange);
  };
}

export default function Scatter404() {
  const ref = useRef<SVGSVGElement>(null);

  useEffect(() => {
    if (ref.current) return animate(ref.current);
  }, []);

  return (
    <svg
      ref={ref}
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      aria-hidden="true"
      className="fill-foreground-strong block h-auto w-full overflow-visible [&_[data-moved]]:fill-[#0284c7] dark:[&_[data-moved]]:fill-[#38bdf8]"
    >
      {DOTS.map(({ x, y }) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r={RADIUS} />
      ))}
    </svg>
  );
}
