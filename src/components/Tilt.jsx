import { useRef } from 'react';

/**
 * Lightweight CSS 3D tilt — no WebGL, no heavy library.
 * Follows the pointer with perspective rotation and a moving glow,
 * and stays flat on touch devices / reduced-motion settings.
 */
export default function Tilt({ children, className = '', max = 9 }) {
  const ref = useRef(null);

  const handleMove = (event) => {
    const el = ref.current;
    if (!el || event.pointerType === 'touch') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const rect = el.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width;
    const y = (event.clientY - rect.top) / rect.height;
    el.style.setProperty('--tilt-x', `${((0.5 - y) * max).toFixed(2)}deg`);
    el.style.setProperty('--tilt-y', `${((x - 0.5) * max).toFixed(2)}deg`);
    el.style.setProperty('--glow-x', `${(x * 100).toFixed(1)}%`);
    el.style.setProperty('--glow-y', `${(y * 100).toFixed(1)}%`);
  };

  const reset = () => {
    const el = ref.current;
    if (!el) return;
    el.style.setProperty('--tilt-x', '0deg');
    el.style.setProperty('--tilt-y', '0deg');
  };

  return (
    <div
      ref={ref}
      className={`tilt ${className}`}
      onPointerMove={handleMove}
      onPointerLeave={reset}
    >
      {children}
    </div>
  );
}
