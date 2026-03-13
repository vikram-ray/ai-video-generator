/**
 * BigStatement — one massive word/phrase explodes onto screen with a scale pop,
 * rest of text fades in below. Great for punchy short scenes.
 * Background gets a radial glow burst on entry.
 */
import { useCurrentFrame, useVideoConfig, interpolate, spring } from "remotion";

interface Props {
  text: string;
  accentColor: string;
  sceneIndex: number;
  totalScenes: number;
  durationInFrames: number;
}

export const BigStatement: React.FC<Props> = ({
  text,
  accentColor,
  sceneIndex,
  totalScenes,
  durationInFrames,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const words = text.split(" ");
  // First 1-2 words are the "big" part
  const bigWordCount = words.length <= 4 ? words.length : 2;
  const bigText = words.slice(0, bigWordCount).join(" ");
  const restText = words.slice(bigWordCount).join(" ");

  // Big word: scale pop from 1.4 → 1.0
  const bigScale = spring({
    frame,
    fps,
    config: { damping: 12, stiffness: 300, mass: 0.6 },
    from: 1.5,
    to: 1,
    durationInFrames: 16,
  });

  const bigOpacity = interpolate(frame, [0, 6], [0, 1], { extrapolateRight: "clamp" });

  // Rest text slides up after big word
  const restY = spring({
    frame: Math.max(0, frame - 10),
    fps,
    config: { damping: 18, stiffness: 160 },
    from: 30,
    to: 0,
    durationInFrames: 18,
  });
  const restOpacity = interpolate(frame, [10, 24], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  // Radial glow burst on entry
  const glowOpacity = interpolate(frame, [0, 8, 40], [0.8, 0.4, 0], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  const exitOpacity = interpolate(frame, [durationInFrames - 10, durationInFrames], [1, 0], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  const pad = (n: number) => String(n).padStart(2, "0");

  return (
    <div style={{
      position: "absolute", inset: 0,
      display: "flex", flexDirection: "column",
      justifyContent: "center", alignItems: "center",
      overflow: "hidden",
    }}>
      {/* Radial glow burst */}
      <div style={{
        position: "absolute",
        width: 800,
        height: 800,
        borderRadius: "50%",
        background: `radial-gradient(circle, ${accentColor}33 0%, transparent 70%)`,
        opacity: glowOpacity,
        pointerEvents: "none",
      }} />

      {/* Counter */}
      <div style={{
        position: "absolute", top: 72, right: 72,
        fontFamily: "'Inter', sans-serif", fontSize: 26, fontWeight: 700,
        color: accentColor, letterSpacing: "3px",
        opacity: Math.min(bigOpacity, exitOpacity),
      }}>
        {pad(sceneIndex + 1)} / {pad(totalScenes)}
      </div>

      <div style={{
        display: "flex", flexDirection: "column",
        alignItems: "center", gap: 16,
        padding: "0 60px",
        opacity: exitOpacity,
      }}>
        {/* Big explosive text */}
        <div style={{
          fontSize: words.length <= 4 ? 110 : 96,
          fontWeight: 900,
          fontFamily: "'Inter', sans-serif",
          color: accentColor,
          textAlign: "center",
          lineHeight: 1.05,
          letterSpacing: "-3px",
          transform: `scale(${bigScale})`,
          opacity: bigOpacity,
          textShadow: `0 0 80px ${accentColor}66, 0 4px 40px rgba(0,0,0,0.7)`,
        }}>
          {bigText}
        </div>

        {/* Rest of text */}
        {restText && (
          <div style={{
            fontSize: 58,
            fontWeight: 700,
            fontFamily: "'Inter', sans-serif",
            color: "rgba(255,255,255,0.9)",
            textAlign: "center",
            lineHeight: 1.3,
            letterSpacing: "-1px",
            transform: `translateY(${restY}px)`,
            opacity: restOpacity,
            textShadow: "0 4px 24px rgba(0,0,0,0.5)",
          }}>
            {restText}
          </div>
        )}
      </div>
    </div>
  );
};
