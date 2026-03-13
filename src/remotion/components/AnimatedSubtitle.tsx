import { useCurrentFrame, interpolate, spring, useVideoConfig } from "remotion";

interface Word {
  text: string;
  startFrame: number;
  endFrame: number;
}

interface AnimatedSubtitleProps {
  text: string;
  startFrame: number;
  durationInFrames: number;
  accentColor?: string;
}

const buildWordTimings = (
  text: string,
  startFrame: number,
  durationInFrames: number
): Word[] => {
  const words = text.trim().split(/\s+/);
  const framesPerWord = durationInFrames / words.length;
  return words.map((word, i) => ({
    text: word,
    startFrame: startFrame + i * framesPerWord,
    endFrame: startFrame + (i + 1) * framesPerWord,
  }));
};

const WordPill: React.FC<{
  word: Word;
  frame: number;
  fps: number;
  accentColor: string;
}> = ({ word, frame, fps, accentColor }) => {
  const isActive = frame >= word.startFrame && frame < word.endFrame;
  const isPast = frame >= word.endFrame;

  const pillScale = isActive
    ? spring({
        frame: frame - word.startFrame,
        fps,
        config: { damping: 14, stiffness: 280 },
        from: 0.85,
        to: 1,
      })
    : 1;

  const pillOpacity = isActive
    ? spring({
        frame: frame - word.startFrame,
        fps,
        config: { damping: 20, stiffness: 300 },
        from: 0,
        to: 1,
      })
    : 0;

  return (
    <span
      style={{
        position: "relative",
        display: "inline-block",
        transform: `scale(${isActive ? pillScale : 1})`,
        transformOrigin: "center bottom",
      }}
    >
      {/* Pill background - only visible when active */}
      {isActive && (
        <span
          style={{
            position: "absolute",
            inset: "-6px -14px",
            backgroundColor: accentColor,
            borderRadius: 14,
            opacity: pillOpacity,
            zIndex: 0,
          }}
        />
      )}
      <span
        style={{
          position: "relative",
          zIndex: 1,
          fontSize: 64,
          fontWeight: 800,
          fontFamily: "'Inter', 'Helvetica Neue', sans-serif",
          letterSpacing: "-0.5px",
          lineHeight: 1.35,
          color: isActive
            ? "#000000"
            : isPast
            ? "rgba(255,255,255,0.5)"
            : "rgba(255,255,255,0.85)",
          textShadow: isActive ? "none" : "0 2px 10px rgba(0,0,0,0.6)",
        }}
      >
        {word.text}
      </span>
    </span>
  );
};

export const AnimatedSubtitle: React.FC<AnimatedSubtitleProps> = ({
  text,
  startFrame,
  durationInFrames,
  accentColor = "#76b900",
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const words = buildWordTimings(text, startFrame, durationInFrames);

  const containerOpacity = interpolate(
    frame,
    [startFrame, startFrame + 6, startFrame + durationInFrames - 6, startFrame + durationInFrames],
    [0, 1, 1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  const slideY = interpolate(
    frame,
    [startFrame, startFrame + 10],
    [24, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  return (
    <div
      style={{
        opacity: containerOpacity,
        transform: `translateY(${slideY}px)`,
        display: "flex",
        flexWrap: "wrap",
        justifyContent: "center",
        alignItems: "center",
        gap: "8px 14px",
        padding: "0 56px",
        lineHeight: 1.5,
      }}
    >
      {words.map((word, i) => (
        <WordPill
          key={i}
          word={word}
          frame={frame}
          fps={fps}
          accentColor={accentColor}
        />
      ))}
    </div>
  );
};
