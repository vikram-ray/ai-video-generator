/**
 * SceneLayout — routes each scene to the most appropriate visual layout.
 * Assignment logic:
 *  - Scenes with numbers/stats → StatCard
 *  - Very short scenes (≤ 5 words) → BigStatement
 *  - Every 3rd scene → TypewriterBlock
 *  - Every 4th scene → SplitReveal
 *  - Default → QuoteSlam
 */
import { SplitReveal } from "./layouts/SplitReveal";
import { TypewriterBlock } from "./layouts/TypewriterBlock";
import { BigStatement } from "./layouts/BigStatement";
import { StatCard } from "./layouts/StatCard";
import { QuoteSlam } from "./layouts/QuoteSlam";

interface SceneLayoutProps {
  text: string;
  accentColor: string;
  sceneIndex: number;
  totalScenes: number;
  durationInFrames: number;
}

const hasNumber = (text: string) =>
  /\$[\d,]+|\d+(?:,\d{3})*(?:\s*(?:billion|million|trillion|thousand|%))?\b/i.test(text);

const wordCount = (text: string) => text.trim().split(/\s+/).length;

const pickLayout = (text: string, index: number): "stat" | "big" | "typewriter" | "split" | "slam" => {
  if (hasNumber(text)) return "stat";
  if (wordCount(text) <= 5) return "big";
  if (index % 4 === 2) return "typewriter";
  if (index % 4 === 0) return "split";
  return "slam";
};

export const SceneLayout: React.FC<SceneLayoutProps> = (props) => {
  const layout = pickLayout(props.text, props.sceneIndex);

  switch (layout) {
    case "stat":      return <StatCard {...props} />;
    case "big":       return <BigStatement {...props} />;
    case "typewriter":return <TypewriterBlock {...props} />;
    case "split":     return <SplitReveal {...props} />;
    case "slam":      return <QuoteSlam {...props} />;
  }
};
