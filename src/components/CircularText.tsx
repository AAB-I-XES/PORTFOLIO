import {
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from "react";
import {
  cancelFrame,
  frame,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from "motion/react";
import "./CircularText.css";

export type CircularHoverMode = "slowDown" | "speedUp" | "pause" | "goBonkers";
export type CircularDirection = "clockwise" | "counterclockwise";

export interface CircularTextProps {
  text: string;
  spinDuration?: number;
  onHover?: CircularHoverMode;
  direction?: CircularDirection;
  size?: number;
  fontSize?: number;
  fontWeight?: number;
  letterSpacing?: number;
  color?: string;
  startAngle?: number;
  fill?: boolean;
  repeat?: number;
  ring?: boolean;
  ringColor?: string;
  tilt?: number;
  hoverTilt?: number;
  draggable?: boolean;
  children?: ReactNode;
  className?: string;
}

const HOVER_MULTIPLIERS: Record<CircularHoverMode, number> = {
  slowDown: 0.5,
  speedUp: 4,
  pause: 0,
  goBonkers: 20,
};

const MAX_ANGULAR_FLING = 1440;

const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

const clampNumber = (val: number, min: number, max: number) =>
  val < min ? min : val > max ? max : val;

export default function CircularText({
  text = "",
  spinDuration = 20,
  onHover = "speedUp",
  direction = "clockwise",
  size = 200,
  fontSize = 24,
  fontWeight = 900,
  letterSpacing = 0,
  color = "",
  startAngle = 0,
  fill = true,
  repeat = 1,
  ring = false,
  ringColor = "",
  tilt = 0,
  hoverTilt = 0,
  draggable = false,
  children,
  className = "",
}: CircularTextProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const glyphRefs = useRef<Array<HTMLSpanElement | null>>([]);
  const physicsRef = useRef({
    dragging: false,
    hovering: false,
    flingVelocity: 0,
    cruiseVelocity: 0,
    prevPointerAngle: null as number | null,
    accumulatedTravel: 0,
    samples: [] as Array<[number, number]>,
  });

  const [measuredWidths, setMeasuredWidths] = useState<number[] | null>(null);
  const [settled, setSettled] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  const reduceMotion = useReducedMotion();
  const rotation = useMotionValue(0);
  const speedMultiplier = useSpring(1, { stiffness: 60, damping: 18 });
  const ringScale = useSpring(1, { stiffness: 300, damping: 20 });
  const tiltX = useSpring(0, { stiffness: 150, damping: 18 });
  const tiltY = useSpring(0, { stiffness: 150, damping: 18 });

  const glyphs = useMemo(() => Array.from(text ?? ""), [text]);
  const copyCount = Math.max(1, Math.round(repeat) || 1);
  const ringLetters = useMemo(
    () => Array.from({ length: copyCount }, () => glyphs).flat(),
    [glyphs, copyCount],
  );

  const letterAngles = useMemo(() => {
    const count = glyphs.length;
    if (!count) return [];
    if (fill) {
      return ringLetters.map(
        (_, idx) => startAngle + (360 / ringLetters.length) * idx,
      );
    }

    const knownWidths =
      measuredWidths && measuredWidths.length === count ? measuredWidths : null;
    const degPerPx = 180 / (Math.PI * Math.max(size / 2 - fontSize * 0.6, 1));
    const arcSpans = glyphs.map((glyph, idx) => {
      const glyphW = knownWidths
        ? knownWidths[idx]
        : fontSize * (glyph === " " ? 0.3 : 0.6);
      return Math.max(0, glyphW + letterSpacing * fontSize) * degPerPx;
    });

    const totalArc = arcSpans.reduce((sum, arc) => sum + arc, 0);
    const compression =
      totalArc > 0 ? Math.min(1, 360 / (totalArc * copyCount)) : 1;

    const computed: number[] = [];
    for (let copy = 0; copy < copyCount; copy += 1) {
      let cursor =
        startAngle + (360 / copyCount) * copy - (arcSpans[0] * compression) / 2;
      for (let i = 0; i < count; i += 1) {
        const span = arcSpans[i] * compression;
        computed.push(cursor + span / 2);
        cursor += span;
      }
    }
    return computed;
  }, [
    glyphs,
    ringLetters,
    copyCount,
    fill,
    startAngle,
    size,
    fontSize,
    letterSpacing,
    measuredWidths,
  ]);

  useIsomorphicLayoutEffect(() => {
    if (fill) return;
    let active = true;
    const syncGlyphMetrics = () => {
      if (!active) return;
      const next = glyphs.map(
        (_, i) => glyphRefs.current[i]?.offsetWidth ?? 0,
      );
      setMeasuredWidths((prev) =>
        prev &&
        prev.length === next.length &&
        prev.every((val, idx) => val === next[idx])
          ? prev
          : next,
      );
    };
    syncGlyphMetrics();
    document.fonts?.ready.then(syncGlyphMetrics).catch(() => {});
    return () => {
      active = false;
    };
  }, [fill, glyphs, fontSize, fontWeight, className]);

  useEffect(() => {
    const rafId = requestAnimationFrame(() => setSettled(true));
    return () => cancelAnimationFrame(rafId);
  }, []);

  useEffect(() => {
    const root = rootRef.current;
    const state = physicsRef.current;
    const dirSign = direction === "counterclockwise" ? -1 : 1;
    state.cruiseVelocity =
      spinDuration > 0 && !reduceMotion ? (360 / spinDuration) * dirSign : 0;

    if (!root || reduceMotion) return;

    const updateRotation = ({ delta }: { delta: number }) => {
      if (state.dragging) return;
      const dt = Math.min(delta, 100) / 1000;
      state.flingVelocity *= Math.exp(-dt / 0.7);
      if (Math.abs(state.flingVelocity) < 1) state.flingVelocity = 0;
      const angularSpeed =
        state.cruiseVelocity * speedMultiplier.get() + state.flingVelocity;
      if (angularSpeed) {
        rotation.set((rotation.get() + angularSpeed * dt) % 360);
      }
    };

    let observing = false;
    const intersectionObserver = new IntersectionObserver(([entry]) => {
      const visible = Boolean(entry?.isIntersecting);
      if (visible === observing) return;
      observing = visible;
      if (observing) frame.update(updateRotation, true);
      else cancelFrame(updateRotation);
    });
    intersectionObserver.observe(root);

    return () => {
      intersectionObserver.disconnect();
      cancelFrame(updateRotation);
    };
  }, [spinDuration, direction, reduceMotion, rotation, speedMultiplier]);

  useEffect(() => {
    if (hoverTilt && !reduceMotion) return;
    tiltX.set(0);
    tiltY.set(0);
  }, [hoverTilt, reduceMotion, tiltX, tiltY]);

  const updateScale = () => {
    const state = physicsRef.current;
    const shrinkHover = state.hovering && onHover === "goBonkers" && !reduceMotion;
    ringScale.set((shrinkHover ? 0.8 : 1) * (state.dragging ? 0.96 : 1));
  };

  const getPointerAngle = (event: ReactPointerEvent<HTMLDivElement>) => {
    const root = rootRef.current;
    if (!root) return null;
    const rect = root.getBoundingClientRect();
    const dx = event.clientX - (rect.left + rect.width / 2);
    const dy = event.clientY - (rect.top + rect.height / 2);
    if (Math.hypot(dx, dy) < rect.width * 0.06) return null;
    return (Math.atan2(dy, dx) * 180) / Math.PI;
  };

  const handlePointerEnter = () => {
    physicsRef.current.hovering = true;
    if (onHover && !reduceMotion) {
      speedMultiplier.set(HOVER_MULTIPLIERS[onHover] ?? 1);
    }
    updateScale();
  };

  const handlePointerLeave = () => {
    physicsRef.current.hovering = false;
    speedMultiplier.set(1);
    tiltX.set(0);
    tiltY.set(0);
    updateScale();
  };

  const handlePointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    const state = physicsRef.current;
    const root = rootRef.current;
    if (!root) return;

    if (state.dragging) {
      const angle = getPointerAngle(event);
      if (angle !== null) {
        if (state.prevPointerAngle !== null) {
          let step = angle - state.prevPointerAngle;
          if (step > 180) step -= 360;
          if (step < -180) step += 360;
          state.accumulatedTravel += step;
          rotation.set((rotation.get() + step) % 360);
          state.samples.push([event.timeStamp, state.accumulatedTravel]);
          while (
            state.samples.length > 2 &&
            event.timeStamp - state.samples[0][0] > 100
          ) {
            state.samples.shift();
          }
        }
        state.prevPointerAngle = angle;
      }
    }

    if (!hoverTilt || reduceMotion || event.pointerType === "touch") return;
    const rect = root.getBoundingClientRect();
    const normX = clampNumber(
      ((event.clientX - rect.left) / rect.width) * 2 - 1,
      -1,
      1,
    );
    const normY = clampNumber(
      ((event.clientY - rect.top) / rect.height) * 2 - 1,
      -1,
      1,
    );
    tiltX.set(-normY * hoverTilt);
    tiltY.set(normX * hoverTilt);
  };

  const handlePointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!draggable || (event.pointerType === "mouse" && event.button !== 0)) {
      return;
    }
    const state = physicsRef.current;
    state.dragging = true;
    state.flingVelocity = 0;
    state.prevPointerAngle = getPointerAngle(event);
    state.accumulatedTravel = 0;
    state.samples = [[event.timeStamp, 0]];
    event.currentTarget.setPointerCapture?.(event.pointerId);
    setIsDragging(true);
    updateScale();
  };

  const handlePointerUp = (event: ReactPointerEvent<HTMLDivElement>) => {
    const state = physicsRef.current;
    if (!state.dragging) return;
    state.dragging = false;
    setIsDragging(false);
    updateScale();

    const [firstTime, firstTravel] = state.samples[0];
    const lastTime = state.samples[state.samples.length - 1][0];
    const spanMs = event.timeStamp - firstTime;
    const flingDegPerSec =
      spanMs > 0 && event.timeStamp - lastTime < 80
        ? ((state.accumulatedTravel - firstTravel) / spanMs) * 1000
        : 0;

    state.flingVelocity = reduceMotion
      ? 0
      : clampNumber(flingDegPerSec, -MAX_ANGULAR_FLING, MAX_ANGULAR_FLING) -
        state.cruiseVelocity * speedMultiplier.get();
  };

  return (
    <div
      ref={rootRef}
      className={`circular-text ${className}`.trim()}
      data-settled={settled ? "" : undefined}
      style={{
        width: size,
        height: size,
        fontSize,
        fontWeight,
        color: color || undefined,
        perspective: size * 2.5,
        cursor: draggable ? (isDragging ? "grabbing" : "grab") : undefined,
        touchAction: draggable ? "none" : undefined,
        userSelect: draggable ? "none" : undefined,
        WebkitUserSelect: draggable ? "none" : undefined,
      }}
      onPointerEnter={handlePointerEnter}
      onPointerLeave={handlePointerLeave}
      onPointerMove={handlePointerMove}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
    >
      <motion.div
        className="circular-text__tilt"
        style={{ rotateX: tiltX, rotateY: tiltY, scale: ringScale }}
      >
        <div
          className="circular-text__plane"
          style={{ transform: tilt ? `rotateX(${tilt}deg)` : undefined }}
        >
          <span
            className="circular-text__line"
            style={{
              borderWidth: Math.max(1, fontSize / 16),
              borderColor: ringColor || undefined,
              opacity: ring ? 1 : 0,
            }}
          />
          <motion.div
            className="circular-text__ring"
            role="img"
            aria-label={text}
            style={{ rotate: rotation }}
          >
            {ringLetters.map((char, i) => (
              <span
                key={i}
                className="circular-text__letter"
                style={{ transform: `rotate(${letterAngles[i] ?? 0}deg)` }}
              >
                <span
                  ref={
                    i < glyphs.length
                      ? (el) => {
                          glyphRefs.current[i] = el;
                        }
                      : undefined
                  }
                >
                  {char}
                </span>
              </span>
            ))}
          </motion.div>
        </div>
        {children != null && children !== false ? (
          <div className="circular-text__center">{children}</div>
        ) : null}
      </motion.div>
    </div>
  );
}
