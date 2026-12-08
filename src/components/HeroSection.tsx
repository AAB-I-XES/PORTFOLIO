import { useEffect, useMemo, useState } from "react";
import CircularText from "./CircularText";
import WarpText from "./WarpText";
import emblemData from "./emblem-data.json";

const HERO_NAME = "DIBYAJYOTI RABHA";

function pointsToSvgPath(points: number[][]): string {
  return (
    points
      .map(
        ([x, y], index) =>
          `${index === 0 ? "M" : "L"}${x.toFixed(2)} ${(-y).toFixed(2)}`,
      )
      .join("") + "Z"
  );
}

export default function HeroSection() {
  const [isCompact, setIsCompact] = useState(
    () => typeof window !== "undefined" && window.innerWidth < 640,
  );

  useEffect(() => {
    const onResize = () => setIsCompact(window.innerWidth < 640);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  const emblemPath = useMemo(
    () =>
      emblemData
        .map((shape) =>
          [pointsToSvgPath(shape.o), ...shape.h.map(pointsToSvgPath)].join(" "),
        )
        .join(" "),
    [],
  );

  return (
    <section
      id="hero"
      className="agency-section agency-hero relative flex min-h-[100svh] w-full flex-col justify-end bg-transparent px-[clamp(20px,4vw,56px)] pb-[clamp(16px,3vh,36px)]"
      aria-label="Dibyajyoti Rabha — 3D chrome emblem"
    >
      <div className="pointer-events-none relative z-20 w-full">
        <div className="pointer-events-auto mb-5 w-fit">
          <CircularText
            text="CREATIVE*DEVELOPER*ILLUSTRATOR*"
            onHover="speedUp"
            direction="clockwise"
            spinDuration={20}
            size={isCompact ? 104 : 138}
            fontSize={isCompact ? 9 : 11}
            fontWeight={800}
            color="#f1f3f6"
            ring
            ringColor="rgba(241, 243, 246, 0.22)"
            draggable
            hoverTilt={20}
            className="tracking-[0.04em]"
          >
            <svg
              viewBox="-4.3 -2.8 8.6 5.6"
              className="h-[16px] w-[26px] text-[#f1f3f6]/90 sm:h-[20px] sm:w-[32px]"
              aria-hidden="true"
            >
              <path d={emblemPath} fill="currentColor" fillRule="evenodd" />
            </svg>
          </CircularText>
        </div>

        <div className="mb-[clamp(6px,1.5vh,18px)] flex items-end justify-between font-[family-name:var(--font-grotesk)] text-[15px] leading-[1.4] text-[#8b95a3] sm:text-[17px]">
          <span>
            Creative developer
            <br />
            and illustrator
          </span>
          <span>Scroll</span>
        </div>

        <h1 className="sr-only">{HERO_NAME}</h1>

        <WarpText
          text={HERO_NAME}
          warpStrength={0.075}
          warpScale={1.7}
          speed={0.55}
          lens="bulge"
          pointerInfluence={0.42}
          pointerStrength={0.38}
          refraction={0.018}
          chromatic={0.35}
          idleDrift={0.2}
          ripple
          clickRipple
          intro
          fontFamily='"adelphi-pe-variable", "Familjen Grotesk", sans-serif'
          fontVariationSettings='"slnt" -5, "opsz" 18, "wght" 800'
          fontWeight={800}
          fontSize="clamp(28px, 8.6vw, 156px)"
          letterSpacing="-0.04em"
          lineHeight={0.9}
          color="#ffffff"
          align="left"
          uppercase
          className="pointer-events-auto h-[clamp(76px,11.5vw,184px)] w-full mix-blend-difference"
        />
      </div>
    </section>
  );
}
