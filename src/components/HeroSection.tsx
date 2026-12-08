import WarpText from "./WarpText";

const HERO_NAME = "DIBYAJYOTI RABHA";

export default function HeroSection() {
  return (
    <section
      id="hero"
      className="agency-section agency-hero relative flex min-h-[100svh] w-full flex-col justify-end bg-transparent px-[clamp(20px,4vw,56px)] pb-[clamp(16px,3vh,36px)]"
      aria-label="Dibyajyoti Rabha — 3D chrome emblem"
    >
      <div className="pointer-events-none relative w-full">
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
