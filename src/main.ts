import "@fontsource-variable/inter-tight/wght.css";
import "@fontsource-variable/jetbrains-mono/wght.css";
import "./styles/base.css";
import { createStage } from "./player/stage.ts";

const stage = createStage();

// Spool isn't needed for the first view, so he arrives once the page has settled
const whenIdle = window.requestIdleCallback ?? ((fn: () => void) => setTimeout(fn, 200));
whenIdle(
  async () => {
    const { createCompanion } = await import("./companion/index.ts");
    createCompanion(stage);
  },
  { timeout: 1500 },
);
