import { useCurrentFrame, useVideoConfig, interpolate } from "remotion";

const GRADIENT_COLORS = [
  ["#0f0c29", "#302b63", "#24243e"],
  ["#1a1a2e", "#16213e", "#0f3460"],
  ["#0d0d0d", "#1a0533", "#2d1b69"],
  ["#0a0a1a", "#1e3a5f", "#0d2137"],
];

export const GradientBackground: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  const cycleLength = durationInFrames / GRADIENT_COLORS.length;
  const cycleIndex = Math.floor(frame / cycleLength) % GRADIENT_COLORS.length;
  const nextIndex = (cycleIndex + 1) % GRADIENT_COLORS.length;
  const progress = (frame % cycleLength) / cycleLength;

  const current = GRADIENT_COLORS[cycleIndex];
  const next = GRADIENT_COLORS[nextIndex];

  const lerp = (a: string, b: string, t: number) => {
    const parse = (hex: string) => [
      parseInt(hex.slice(1, 3), 16),
      parseInt(hex.slice(3, 5), 16),
      parseInt(hex.slice(5, 7), 16),
    ];
    const ca = parse(a);
    const cb = parse(b);
    const r = Math.round(ca[0] + (cb[0] - ca[0]) * t);
    const g = Math.round(ca[1] + (cb[1] - ca[1]) * t);
    const bv = Math.round(ca[2] + (cb[2] - ca[2]) * t);
    return `rgb(${r},${g},${bv})`;
  };

  const c0 = lerp(current[0], next[0], progress);
  const c1 = lerp(current[1], next[1], progress);
  const c2 = lerp(current[2], next[2], progress);

  const angle = interpolate(frame, [0, durationInFrames], [135, 225]);

  // Slow breathe: scale oscillates 1.0 → 1.04 → 1.0 over ~4 seconds
  const breathePeriod = 120; // frames
  const breathe = 1 + 0.04 * Math.sin((frame / breathePeriod) * Math.PI * 2);

  return (
    <div
      style={{
        position: "absolute",
        inset: "-5%",
        transform: `scale(${breathe})`,
        background: `linear-gradient(${angle}deg, ${c0}, ${c1}, ${c2})`,
      }}
    />
  );
};
