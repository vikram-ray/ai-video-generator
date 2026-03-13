/**
 * StatCard — designed for scenes with numbers/stats.
 * Detects numbers in the text and renders them huge with a counter animation.
 * Rest of text appears as supporting copy below.
 */
import { useCurrentFrame, useVideoConfig, interpolate, spring } from "remotion";

interface Props {
  text: string;
  accentColor: string;
  sceneIndex: number;
  totalScenes: number;
  durationInFrames: number;
}

// Extract first number-like token from text
const extractStat = (text: string): { before: string; stat: string; after: string } | null => {
  const match = text.match(/(\$[\d,]+(?:,\d{3})*(?:\.\d+)?(?:\s*(?:billion|million|trillion|thousand))?|\d+(?:,\d{3})*(?:\.\d+)?(?:\s*(?:billion|million|trillion|thousand|%|x))?)/i);
  if (!match || !match.index) return null;
  return {
    before: text.slice(0, match.index).trim(),
    stat: match[0].trim(),
    after: text.slice(match.index + match[0].length).trim(),
  };
};

export const StatCard: React.FC<Props> = ({
  text,
  accentColor,
  sceneIndex,
  totalScenes,
  durationInFrames,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const parsed = extractStat(text);

  const containerOpacity = interpolate(frame, [0, 10], [0, 1], { extrapolateRight: "clamp" });
  const exitOpacity = interpolate(frame, [durationInFrames - 10, durationInFrames], [1, 0], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });
  const combinedOpacity = Math.min(containerOpacity, exitOpacity);

  const statScale = spring({
    frame,
    fps,
    config: { damping: 14, stiffness: 200, mass: 0.7 },
    from: 0.6,
    to: 1,
    durationInFrames: 20,
  });

  const textY = spring({
    frame: Math.max(0, frame - 8),
    fps,
    config: { damping: 18, stiffness: 160 },
    from: 30,
    to: 0,
    durationInFrames: 18,
  });
  const textOpacity = interpolate(frame, [8, 22], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  // Horizontal rule grows
  const ruleWidth = interpolate(frame, [12, 30], [0, 100], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  const pad = (n: number) => String(n).padStart(2, "0");

  if (!parsed) {
    // Fallback: just show text cleanly
    return (
      <div style={{
        position: "absolute", inset: 0,
        display: "flex", flexDirection: "column",
        justifyContent: "center", alignItems: "center",
        padding: "0 72px",
        opacity: combinedOpacity,
      }}>
        <div style={{
          fontSize: 72, fontWeight: 800,
          fontFamily: "'Inter', sans-serif",
          color: "#fff", textAlign: "center",
          lineHeight: 1.25, letterSpacing: "-1.5px",
        }}>
          {text}
        </div>
      </div>
    );
  }

  return (
    <div style={{
      position: "absolute", inset: 0,
      display: "flex", flexDirection: "column",
      justifyContent: "center", alignItems: "flex-start",
      padding: "0 80px",
    }}>
      {/* Counter */}
      <div style={{
        position: "absolute", top: 72, right: 72,
        fontFamily: "'Inter', sans-serif", fontSize: 26, fontWeight: 700,
        color: accentColor, letterSpacing: "3px",
        opacity: combinedOpacity,
      }}>
        {pad(sceneIndex + 1)} / {pad(totalScenes)}
      </div>

      {/* Before text */}
      {parsed.before && (
        <div style={{
          fontSize: 32, fontWeight: 500,
          fontFamily: "'Inter', sans-serif",
          color: "rgba(255,255,255,0.6)",
          letterSpacing: "1px",
          textTransform: "uppercase",
          marginBottom: 16,
          opacity: Math.min(textOpacity, exitOpacity),
          transform: `translateY(${textY}px)`,
        }}>
          {parsed.before}
        </div>
      )}

      {/* Big stat number */}
      <div style={{
        fontSize: 120,
        fontWeight: 900,
        fontFamily: "'Inter', sans-serif",
        color: accentColor,
        lineHeight: 1,
        letterSpacing: "-4px",
        transform: `scale(${statScale})`,
        transformOrigin: "left center",
        opacity: Math.min(containerOpacity, exitOpacity),
        textShadow: `0 0 60px ${accentColor}55`,
      }}>
        {parsed.stat}
      </div>

      {/* Rule */}
      <div style={{
        width: `${ruleWidth}%`,
        height: 3,
        backgroundColor: accentColor,
        borderRadius: 2,
        margin: "20px 0",
        opacity: exitOpacity,
        boxShadow: `0 0 16px ${accentColor}88`,
      }} />

      {/* After text */}
      {parsed.after && (
        <div style={{
          fontSize: 52,
          fontWeight: 700,
          fontFamily: "'Inter', sans-serif",
          color: "#ffffff",
          lineHeight: 1.3,
          letterSpacing: "-0.5px",
          opacity: Math.min(textOpacity, exitOpacity),
          transform: `translateY(${textY}px)`,
        }}>
          {parsed.after}
        </div>
      )}
    </div>
  );
};
