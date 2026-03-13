/**
 * QuoteSlam — each word slams in one at a time with a stagger,
 * bold and large. No word-by-word audio sync — just timed stagger
 * based on scene duration. Feels like a spoken word slam poem.
 */
import { useCurrentFrame, useVideoConfig, interpolate, spring } from "remotion";

interface Props {
  text: string;
  accentColor: string;
  sceneIndex: number;
  totalScenes: number;
  durationInFrames: number;
}

export const QuoteSlam: React.FC<Props> = ({
  text,
  accentColor,
  sceneIndex,
  totalScenes,
  durationInFrames,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const words = text.split(" ");
  // Stagger words evenly over first 70% of scene
  const staggerEnd = durationInFrames * 0.7;
  const staggerPerWord = staggerEnd / words.length;

  const exitOpacity = interpolate(
    frame,
    [durationInFrames - 10, durationInFrames],
    [1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  const pad = (n: number) => String(n).padStart(2, "0");

  // Alternating accent color for every 3rd word
  const getWordColor = (i: number) => {
    if (i % 5 === 0) return accentColor;
    return "#ffffff";
  };

  return (
    <div style={{
      position: "absolute", inset: 0,
      display: "flex", flexDirection: "column",
      justifyContent: "center", alignItems: "center",
      padding: "0 64px",
      overflow: "hidden",
    }}>
      {/* Counter */}
      <div style={{
        position: "absolute", top: 72, right: 72,
        fontFamily: "'Inter', sans-serif", fontSize: 26, fontWeight: 700,
        color: accentColor, letterSpacing: "3px", opacity: 0.7 * exitOpacity,
      }}>
        {pad(sceneIndex + 1)} / {pad(totalScenes)}
      </div>

      <div style={{
        display: "flex",
        flexWrap: "wrap",
        justifyContent: "center",
        gap: "8px 16px",
        opacity: exitOpacity,
      }}>
        {words.map((word, i) => {
          const wordFrame = frame - i * staggerPerWord;

          const wordScale = spring({
            frame: Math.max(0, wordFrame),
            fps,
            config: { damping: 10, stiffness: 400, mass: 0.5 },
            from: 0,
            to: 1,
            durationInFrames: 12,
          });

          const wordOpacity = interpolate(
            wordFrame,
            [0, 8],
            [0, 1],
            { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
          );

          const wordY = spring({
            frame: Math.max(0, wordFrame),
            fps,
            config: { damping: 14, stiffness: 350 },
            from: 40,
            to: 0,
            durationInFrames: 12,
          });

          return (
            <span
              key={i}
              style={{
                display: "inline-block",
                fontSize: 80,
                fontWeight: 900,
                fontFamily: "'Inter', sans-serif",
                color: getWordColor(i),
                letterSpacing: "-2px",
                lineHeight: 1.2,
                transform: `scale(${wordScale}) translateY(${wordY}px)`,
                opacity: wordOpacity,
                textShadow: getWordColor(i) === accentColor
                  ? `0 0 40px ${accentColor}88`
                  : "0 4px 20px rgba(0,0,0,0.5)",
              }}
            >
              {word}
            </span>
          );
        })}
      </div>
    </div>
  );
};
