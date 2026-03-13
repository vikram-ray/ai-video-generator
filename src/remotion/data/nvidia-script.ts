export interface Scene {
  text: string;
  durationInFrames: number;
}

export interface VideoScript {
  title: string;
  accentColor: string;
  fps: number;
  scenes: Scene[];
}

// Total duration: ~90 seconds at 30fps = 2700 frames
// Each scene duration is set based on word count (~2.5 words/sec reading pace)
export const nvidiaScript: VideoScript = {
  title: "Why NVIDIA Became the Most Important Company",
  accentColor: "#76b900",
  fps: 30,
  scenes: [
    {
      text: "In 2023, one company became worth more than the entire GDP of France.",
      durationInFrames: 210, // 7s
    },
    {
      text: "That company was NVIDIA.",
      durationInFrames: 120, // 4s
    },
    {
      text: "But NVIDIA didn't start out building AI chips. They built graphics cards for gamers.",
      durationInFrames: 240, // 8s
    },
    {
      text: "In 1999, NVIDIA invented the GPU — a chip designed to render 3D graphics fast.",
      durationInFrames: 240, // 8s
    },
    {
      text: "GPUs could do thousands of small calculations at the same time, in parallel.",
      durationInFrames: 210, // 7s
    },
    {
      text: "Then in 2012, a researcher named Geoffrey Hinton used NVIDIA GPUs to train a neural network.",
      durationInFrames: 270, // 9s
    },
    {
      text: "It crushed every other AI model in the world. The deep learning era had begun.",
      durationInFrames: 240, // 8s
    },
    {
      text: "Training AI requires doing billions of matrix multiplications — exactly what GPUs are built for.",
      durationInFrames: 270, // 9s
    },
    {
      text: "Every major AI lab — OpenAI, Google, Meta — runs on NVIDIA hardware.",
      durationInFrames: 210, // 7s
    },
    {
      text: "A single H100 chip costs $40,000. And companies are buying them by the thousands.",
      durationInFrames: 240, // 8s
    },
    {
      text: "NVIDIA's revenue went from $27 billion in 2022 to over $60 billion in 2024.",
      durationInFrames: 240, // 8s
    },
    {
      text: "No other company controls the picks and shovels of the AI gold rush like NVIDIA does.",
      durationInFrames: 240, // 8s
    },
    {
      text: "Jensen Huang bet on parallel computing 25 years ago. That bet just paid off.",
      durationInFrames: 210, // 7s
    },
    {
      text: "NVIDIA didn't just ride the AI wave. They built the ocean it swims in.",
      durationInFrames: 210, // 7s
    },
  ],
};

export const getTotalFrames = (script: VideoScript): number =>
  script.scenes.reduce((sum, s) => sum + s.durationInFrames, 0);

export const getSceneStartFrame = (script: VideoScript, index: number): number =>
  script.scenes.slice(0, index).reduce((sum, s) => sum + s.durationInFrames, 0);
