import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { buildHouseScene } from './buildHouseScene';

export interface HouseSceneCanvasProps {
  scrollProgressRef: React.MutableRefObject<number>;
  lightTargetRef: React.MutableRefObject<number>;
  reducedMotion: boolean;
  onSunriseChange?: (isSunrise: boolean) => void;
  onWebglError?: () => void;
}

function detectSoftwareWebGL(gl: WebGLRenderingContext | WebGL2RenderingContext): boolean {
  try {
    const debugInfo = gl.getExtension('WEBGL_debug_renderer_info');
    const rendererStr = debugInfo
      ? String(gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL) ?? '')
      : String(gl.getParameter(gl.RENDERER) ?? '');
    return /SwiftShader|llvmpipe|softpipe|Basic Render/i.test(rendererStr);
  } catch {
    return false;
  }
}

let sessionMaxDprCap: number | null = null;

export default function HouseSceneCanvas({
  scrollProgressRef,
  lightTargetRef,
  reducedMotion,
  onSunriseChange,
  onWebglError,
}: HouseSceneCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const reducedMotionRef = useRef(reducedMotion);
  reducedMotionRef.current = reducedMotion;

  const onSunriseChangeRef = useRef(onSunriseChange);
  onSunriseChangeRef.current = onSunriseChange;

  const onWebglErrorRef = useRef(onWebglError);
  onWebglErrorRef.current = onWebglError;

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer | null = null;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: window.innerWidth >= 768,
        powerPreference: 'high-performance',
        alpha: false,
      });
    } catch {
      onWebglErrorRef.current?.();
      return;
    }

    const gl = renderer.getContext();
    if (!gl) {
      renderer.dispose();
      onWebglErrorRef.current?.();
      return;
    }

    const isSoftwareGl = detectSoftwareWebGL(gl);
    const lowHardwareConcurrency =
      typeof navigator.hardwareConcurrency === 'number' && navigator.hardwareConcurrency <= 4;
    const isLowPower = isSoftwareGl || lowHardwareConcurrency || window.innerWidth < 640;

    const maxDpr = isSoftwareGl ? 1 : isLowPower ? 1.35 : 1.75;
    let currentDpr = Math.min(window.devicePixelRatio || 1, maxDpr);
    if (sessionMaxDprCap !== null) {
      currentDpr = Math.min(currentDpr, sessionMaxDprCap);
    }
    currentDpr = Math.max(1, currentDpr);

    renderer.setPixelRatio(currentDpr);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.shadowMap.enabled = !isLowPower;
    if (!isLowPower) {
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    }

    const canvas = renderer.domElement;
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.style.display = 'block';
    container.innerHTML = '';
    container.appendChild(canvas);

    // Build procedural house scene + lightweight RoomEnvironment reflections
    const controller = buildHouseScene({ lowPower: isLowPower });
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmremGenerator.fromScene(roomEnv, 0.04);
    controller.scene.environment = envTarget.texture;
    roomEnv.dispose();
    pmremGenerator.dispose();

    const updateSize = () => {
      if (!renderer || !container) return;
      const width = Math.max(container.clientWidth, 1);
      const height = Math.max(container.clientHeight, 1);
      renderer.setSize(width, height, false);
      controller.camera.aspect = width / height;
      controller.camera.updateProjectionMatrix();
    };
    updateSize();

    const resizeObserver = new ResizeObserver(updateSize);
    resizeObserver.observe(container);

    let disposed = false;
    let contextLost = false;
    let isVisible = true;
    let rafId = 0;
    let syncTimerId = 0;
    let contextLostTimerId = 0;
    let lastTime = performance.now();
    let elapsed = 0;
    let fpsFrames = 0;
    let fpsWindowTime = 0;
    let dampedScroll = scrollProgressRef.current;
    let dampedLight = lightTargetRef.current;
    let lastSunriseFlag: boolean | null = null;

    const handleContextLost = (event: Event) => {
      event.preventDefault();
      contextLost = true;
      cancelAnimationFrame(rafId);
      clearTimeout(syncTimerId);
      clearTimeout(contextLostTimerId);
      contextLostTimerId = window.setTimeout(() => {
        if (!disposed && contextLost) {
          onWebglErrorRef.current?.();
        }
      }, 3000);
    };

    const handleContextRestored = () => {
      clearTimeout(contextLostTimerId);
      contextLost = false;
      lastTime = performance.now();
      fpsFrames = 0;
      fpsWindowTime = 0;
      if (isVisible) {
        scheduleNextFrame();
      }
    };

    canvas.addEventListener('webglcontextlost', handleContextLost, false);
    canvas.addEventListener('webglcontextrestored', handleContextRestored, false);

    function afterDraw(callback: () => void) {
      const gl2 = gl as WebGL2RenderingContext;
      if (typeof gl2.fenceSync === 'function' && gl2.SYNC_GPU_COMMANDS_COMPLETE) {
        const sync = gl2.fenceSync(gl2.SYNC_GPU_COMMANDS_COMPLETE, 0);
        if (sync) {
          gl2.flush();
          const poll = () => {
            if (disposed || contextLost || !isVisible) {
              gl2.deleteSync(sync);
              return;
            }
            const status = gl2.clientWaitSync(sync, 0, 0);
            if (status === gl2.TIMEOUT_EXPIRED) {
              syncTimerId = window.setTimeout(poll, 12);
            } else {
              gl2.deleteSync(sync);
              syncTimerId = window.setTimeout(callback, 20);
            }
          };
          syncTimerId = window.setTimeout(poll, 12);
          return;
        }
      }
      syncTimerId = window.setTimeout(callback, 80);
    }

    const hostEl = container;

    function tick() {
      if (disposed || contextLost || !isVisible || !renderer) return;

      const now = performance.now();
      const rawDt = Math.max(0, (now - lastTime) / 1000);
      const dt = Math.min(rawDt, 0.08);
      lastTime = now;
      elapsed += dt;

      // Monitor average FPS over 2-second windows and step down DPR toward 1 if < 30 FPS
      if (!isSoftwareGl && currentDpr > 1) {
        fpsFrames += 1;
        fpsWindowTime += Math.min(rawDt, 0.5);
        if (fpsWindowTime >= 2.0) {
          const avgFps = fpsFrames / fpsWindowTime;
          if (avgFps < 30) {
            currentDpr = Math.max(1, Number((currentDpr - 0.25).toFixed(2)));
            sessionMaxDprCap =
              sessionMaxDprCap === null
                ? currentDpr
                : Math.min(sessionMaxDprCap, currentDpr);
            renderer.setPixelRatio(currentDpr);
            updateSize();
          }
          fpsFrames = 0;
          fpsWindowTime = 0;
        }
      }

      const rm = reducedMotionRef.current;
      const targetScroll = scrollProgressRef.current;
      const targetLight = lightTargetRef.current;

      if (rm) {
        dampedScroll = targetScroll;
        dampedLight = targetLight;
      } else {
        dampedScroll = THREE.MathUtils.damp(dampedScroll, targetScroll, 7.5, dt);
        dampedLight = THREE.MathUtils.damp(dampedLight, targetLight, 5.0, dt);
      }

      const aspect = Math.max(hostEl.clientWidth, 1) / Math.max(hostEl.clientHeight, 1);
      const { sunriseMix } = controller.update({
        scrollProgress: dampedScroll,
        lightProgress: dampedLight,
        elapsed,
        aspect,
        reducedMotion: rm,
      });

      const isLightHeader = sunriseMix > 0.62;
      if (lastSunriseFlag !== isLightHeader) {
        lastSunriseFlag = isLightHeader;
        onSunriseChangeRef.current?.(isLightHeader);
      }

      renderer.render(controller.scene, controller.camera);
      scheduleNextFrame();
    }

    function scheduleNextFrame() {
      if (disposed || contextLost || !isVisible) return;
      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        rafId = requestAnimationFrame(tick);
      }
    }

    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        const nextVisible = entry.isIntersecting;
        if (nextVisible === isVisible) return;

        isVisible = nextVisible;
        if (!isVisible) {
          cancelAnimationFrame(rafId);
          clearTimeout(syncTimerId);
        } else {
          lastTime = performance.now();
          fpsFrames = 0;
          fpsWindowTime = 0;
          scheduleNextFrame();
        }
      },
      { threshold: 0.01 },
    );
    intersectionObserver.observe(hostEl);

    // Initial synchronous draw so frame 0 renders immediately on mount
    const { sunriseMix: initSunrise } = controller.update({
      scrollProgress: dampedScroll,
      lightProgress: dampedLight,
      elapsed: 0,
      aspect: Math.max(hostEl.clientWidth, 1) / Math.max(hostEl.clientHeight, 1),
      reducedMotion: reducedMotionRef.current,
    });
    lastSunriseFlag = initSunrise > 0.62;
    onSunriseChangeRef.current?.(lastSunriseFlag);
    renderer.render(controller.scene, controller.camera);
    scheduleNextFrame();

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      clearTimeout(syncTimerId);
      clearTimeout(contextLostTimerId);
      intersectionObserver.disconnect();
      resizeObserver.disconnect();
      canvas.removeEventListener('webglcontextlost', handleContextLost);
      canvas.removeEventListener('webglcontextrestored', handleContextRestored);
      controller.dispose();
      envTarget.dispose();
      renderer?.dispose();
      if (canvas.parentElement === container) {
        container.removeChild(canvas);
      }
    };
  }, [scrollProgressRef, lightTargetRef]);

  return <div ref={containerRef} className="h-full w-full" aria-hidden="true" />;
}
