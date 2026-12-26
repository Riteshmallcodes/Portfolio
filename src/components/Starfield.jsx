import { useEffect, useRef } from 'react';

/**
 * Fixed starfield behind the whole page (three.js points).
 * Two depth layers drift slowly; the mouse adds a soft parallax.
 * three.js is loaded lazily so first paint stays light.
 */
export default function Starfield() {
  const mountRef = useRef(null);

  useEffect(() => {
    let disposed = false;
    let cleanup = () => {};
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    import('three').then((THREE) => {
      if (disposed || !mountRef.current) return;
      const mount = mountRef.current;
      const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: false });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
      renderer.setSize(window.innerWidth, window.innerHeight);
      mount.appendChild(renderer.domElement);

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 100);
      camera.position.z = 14;

      const spriteCanvas = document.createElement('canvas');
      spriteCanvas.width = spriteCanvas.height = 64;
      const sctx = spriteCanvas.getContext('2d');
      const sgrad = sctx.createRadialGradient(32, 32, 0, 32, 32, 32);
      sgrad.addColorStop(0, 'rgba(255,255,255,1)');
      sgrad.addColorStop(0.4, 'rgba(255,255,255,0.55)');
      sgrad.addColorStop(1, 'rgba(255,255,255,0)');
      sctx.fillStyle = sgrad;
      sctx.fillRect(0, 0, 64, 64);
      const sprite = new THREE.CanvasTexture(spriteCanvas);

      const mobile = window.innerWidth < 768;
      const layers = [];
      const palette = [
        new THREE.Color('#ffffff'),
        new THREE.Color('#c4b5fd'),
        new THREE.Color('#a5f3fc'),
        new THREE.Color('#f0abfc'),
      ];

      function makeLayer(count, size, spread, opacity) {
        const positions = new Float32Array(count * 3);
        const colors = new Float32Array(count * 3);
        for (let i = 0; i < count; i += 1) {
          positions[i * 3] = (Math.random() - 0.5) * spread;
          positions[i * 3 + 1] = (Math.random() - 0.5) * spread * 0.62;
          positions[i * 3 + 2] = (Math.random() - 0.5) * 18;
          const c = palette[Math.floor(Math.random() * palette.length)];
          const dim = 0.35 + Math.random() * 0.65;
          colors[i * 3] = c.r * dim;
          colors[i * 3 + 1] = c.g * dim;
          colors[i * 3 + 2] = c.b * dim;
        }
        const geo = new THREE.BufferGeometry();
        geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
        const mat = new THREE.PointsMaterial({
          size,
          map: sprite,
          vertexColors: true,
          transparent: true,
          opacity,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
          sizeAttenuation: true,
        });
        const points = new THREE.Points(geo, mat);
        scene.add(points);
        layers.push(points);
        return points;
      }

      makeLayer(mobile ? 700 : 1500, 0.045, 46, 0.85);
      makeLayer(mobile ? 260 : 520, 0.09, 38, 0.95);

      let mouseX = 0;
      let mouseY = 0;
      let targetX = 0;
      let targetY = 0;
      const onMouse = (e) => {
        targetX = (e.clientX / window.innerWidth - 0.5) * 1.4;
        targetY = (e.clientY / window.innerHeight - 0.5) * 0.9;
      };
      const onResize = () => {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
      };
      window.addEventListener('mousemove', onMouse, { passive: true });
      window.addEventListener('resize', onResize);

      let raf = 0;
      const clock = new THREE.Clock();
      const tick = () => {
        const t = clock.getElapsedTime();
        layers[0].rotation.z = t * 0.004;
        layers[1].rotation.z = t * 0.007;
        layers[0].position.y = Math.sin(t * 0.05) * 0.25;
        mouseX += (targetX - mouseX) * 0.04;
        mouseY += (targetY - mouseY) * 0.04;
        camera.position.x = mouseX;
        camera.position.y = -mouseY;
        camera.lookAt(0, 0, 0);
        renderer.render(scene, camera);
        raf = requestAnimationFrame(tick);
      };

      if (reduced) {
        renderer.render(scene, camera);
      } else {
        tick();
      }

      cleanup = () => {
        cancelAnimationFrame(raf);
        window.removeEventListener('mousemove', onMouse);
        window.removeEventListener('resize', onResize);
        layers.forEach((l) => {
          l.geometry.dispose();
          l.material.dispose();
        });
        sprite.dispose();
        renderer.dispose();
        mount.removeChild(renderer.domElement);
      };
    });

    return () => {
      disposed = true;
      cleanup();
    };
  }, []);

  return <div ref={mountRef} className="pointer-events-none fixed inset-0 z-0" aria-hidden="true" />;
}
