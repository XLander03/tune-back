import "./styles/base.css";
import "./styles/companion.css";
import { createStage } from "./player/stage.js";
import { createCompanion } from "./companion/index.js";

createCompanion(createStage());
