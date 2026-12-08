import { useEffect, useRef, useState } from "react";

interface LoadingScreenProps {
  onComplete: () => void;
  onExitStart?: () => void;
}

const EXIT_DURATION = 1000;

export default function LoadingScreen({ onComplete, onExitStart }: LoadingScreenProps) {
  const [progress, setProgress] = useState(0);
  const [isExiting, setIsExiting] = useState(false);
  const [isUnmounted, setIsUnmounted] = useState(false);
  const onCompleteRef = useRef(onComplete);
  const onExitStartRef = useRef(onExitStart);

  onCompleteRef.current = onComplete;
  onExitStartRef.current = onExitStart;

  useEffect(() => {
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let rafId = 0;
    let exitTimer: number | undefined;
    let current = 0;

    const tick = () => {
      current = Math.min(100, current + (reduceMotion ? 100 : 1.6 + Math.random() * 1.4));
      setProgress(Math.floor(current));

      if (current < 100) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        onExitStartRef.current?.();
        setIsExiting(true);
        exitTimer = window.setTimeout(() => {
          setIsUnmounted(true);
          onCompleteRef.current();
        }, reduceMotion ? 0 : EXIT_DURATION);
      }
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      if (exitTimer !== undefined) window.clearTimeout(exitTimer);
    };
  }, []);

  if (isUnmounted) return null;

  return (
    <div
      id="loading-screen"
      role="status"
      aria-label="Loading portfolio"
      style={{
        transform: isExiting ? "translateY(-101%)" : "translateY(0%)",
        transition: "transform 1s cubic-bezier(0.77, 0, 0.18, 1)",
      }}
      className="fixed inset-0 z-[150] flex items-end justify-between bg-[#030304] p-[clamp(20px,4vw,56px)] font-[family-name:var(--font-grotesk)] select-none"
    >
      <span className="text-[17px] font-medium tracking-[-0.01em] text-[#8b95a3]">
        Dibyajyoti Rabha
      </span>
      <b
        className="text-[clamp(64px,16vw,220px)] font-bold leading-[0.8] tracking-[-0.05em] text-[#f1f3f6] tabular-nums"
        aria-live="polite"
      >
        {progress}
      </b>
    </div>
  );
}
