import { useEffect, useRef } from 'react';

/**
 * Real 3D particle accretion disk (three.js points) orbiting the shader
 * black hole. An orthographic camera uses the same coordinate system as
 * the BlackHole shader, so the particles line up with the disk exactly.
 * Two rings rotate at different speeds (inner material orbits faster).
 */
export default function ParticleDisk({ className = '' }) {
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
      mount.appendChild(renderer.domElement);
      renderer.domElement.style.width = '100%';
      renderer.domElement.style.height = '100%';

      const scene = new THREE.Scene();
      const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 50);
      camera.position.z = 10;

      // Soft round sprite so points render as glowing orbs, not squares
      const spriteCanvas = document.createElement('canvas');
      spriteCanvas.width = spriteCanvas.height = 64;
      const ctx = spriteCanvas.getContext('2d');
      const grad = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
      grad.addColorStop(0, 'rgba(255,255,255,1)');
      grad.addColorStop(0.35, 'rgba(255,255,255,0.7)');
      grad.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 64, 64);
      const sprite = new THREE.CanvasTexture(spriteCanvas);

      // Screen-space shadow occlusion, filled in by layout()
      const occlusion = { centerPx: new THREE.Vector2(-9999, -9999), shadowPx: 0 };
      const innerCol = new THREE.Color('#ffd9a0');
      const midCol = new THREE.Color('#fb923c');
      const outerCol = new THREE.Color('#a78bfa');

      function makeRing(count, rMin, rMax, size) {
        const positions = new Float32Array(count * 3);
        const colors = new Float32Array(count * 3);
        for (let i = 0; i < count; i += 1) {
          const r = rMin + (rMax - rMin) * Math.random() ** 1.4;
          const a = Math.random() * Math.PI * 2;
          positions[i * 3] = Math.cos(a) * r;
          positions[i * 3 + 1] = Math.sin(a) * r;
          positions[i * 3 + 2] = (Math.random() - 0.5) * 0.05 * (1.6 - r);
          const k = (r - 0.42) / 1.3;
          const c = k < 0.4
            ? innerCol.clone().lerp(midCol, k / 0.4)
            : midCol.clone().lerp(outerCol, Math.min(1, (k - 0.4) / 0.6));
          const dim = 0.45 + Math.random() * 0.85;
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
          opacity: 0.9,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
          sizeAttenuation: false,
        });
        // Particles on the far side disappear behind the event horizon
        mat.onBeforeCompile = (shader) => {
          shader.uniforms.uCenterPx = { value: occlusion.centerPx };
          shader.uniforms.uShadowPx = { value: occlusion.shadowPx };
          mat.userData.shader = shader;
          shader.fragmentShader =
            'uniform vec2 uCenterPx;\nuniform float uShadowPx;\n' +
            shader.fragmentShader.replace(
              '#include <clipping_planes_fragment>',
              `#include <clipping_planes_fragment>
               vec2 dpx = gl_FragCoord.xy - uCenterPx;
               if (dpx.y > 0.0 && length(dpx) < uShadowPx) discard;`,
            );
        };
        return new THREE.Points(geo, mat);
      }

      const mobile = window.innerWidth < 768;
      const inner = makeRing(mobile ? 900 : 1900, 0.44, 0.95, 3.2);
      const outer = makeRing(mobile ? 800 : 1700, 0.95, 1.72, 2.6);

      // Disk plane tilted towards the viewer, matching the shader ellipse
      const diskGroup = new THREE.Group();
      diskGroup.rotation.x = Math.acos(0.3);
      diskGroup.add(inner, outer);
      const tiltGroup = new THREE.Group();
      tiltGroup.rotation.z = -0.16;
      tiltGroup.add(diskGroup);
      scene.add(tiltGroup);

      function layout() {
        const w = mount.clientWidth;
        const h = mount.clientHeight;
        if (!w || !h) return;
        renderer.setSize(w, h, false);
        const minSide = Math.min(w, h);
        camera.left = -w / minSide;
        camera.right = w / minSide;
        camera.top = h / minSide;
        camera.bottom = -h / minSide;
        camera.updateProjectionMatrix();
        // Same centre/scale maths as the BlackHole shader
        const desktop = w >= 900;
        tiltGroup.position.x = desktop ? (0.36 * w) / minSide : 0;
        tiltGroup.position.y = desktop ? 0.04 : (0.42 * h) / minSide;
        const s = desktop ? 0.88 : 0.72;
        tiltGroup.scale.set(s, s, s);
        const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
        occlusion.centerPx.set(
          (0.5 + tiltGroup.position.x / (2 * camera.right)) * w * dpr,
          (0.5 + tiltGroup.position.y / (2 * camera.top)) * h * dpr,
        );
        occlusion.shadowPx = 0.335 * s * (minSide / 2) * dpr;
        [inner, outer].forEach((pts) => {
          const sh = pts.material.userData.shader;
          if (sh) {
            sh.uniforms.uCenterPx.value = occlusion.centerPx;
            sh.uniforms.uShadowPx.value = occlusion.shadowPx;
          }
        });
      }
      layout();
      window.addEventListener('resize', layout);

      let raf = 0;
      let visible = true;
      const clock = new THREE.Clock();
      const tick = () => {
        const t = clock.getElapsedTime();
        inner.rotation.z = -t * 0.32;
        outer.rotation.z = -t * 0.16;
        renderer.render(scene, camera);
        if (visible) raf = requestAnimationFrame(tick);
      };
      const io = new IntersectionObserver(
        ([entry]) => {
          const was = visible;
          visible = entry.isIntersecting;
          if (visible && !was && !reduced) raf = requestAnimationFrame(tick);
        },
        { threshold: 0.02 },
      );
      io.observe(mount);

      if (reduced) {
        inner.rotation.z = -4.5;
        outer.rotation.z = -2.2;
        renderer.render(scene, camera);
      } else {
        tick();
      }

      cleanup = () => {
        cancelAnimationFrame(raf);
        io.disconnect();
        window.removeEventListener('resize', layout);
        [inner, outer].forEach((p) => {
          p.geometry.dispose();
          p.material.dispose();
        });
        sprite.dispose();
        renderer.dispose();
        if (renderer.domElement.parentNode === mount) mount.removeChild(renderer.domElement);
      };
    });

    return () => {
      disposed = true;
      cleanup();
    };
  }, []);

  return <div ref={mountRef} className={className} aria-hidden="true" />;
}
