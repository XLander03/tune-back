import fs from "fs";
import path from "path";

const root = import.meta.dirname;
const srcDir = path.join(root, "src");
const outPath = path.join(root, "index.html");

const html = fs.readFileSync(path.join(srcDir, "index.html"), "utf8");
const css = fs.readFileSync(path.join(srcDir, "base.css"), "utf8");

const scripts = [
  "content.js",
  "dial.js",
  "world-childhood.js",
  "world-2020.js",
  "world-college.js",
  "world-2024.js",
  "world-carbon.js",
  "world-2025.js",
  "world-2026.js",
  "world-yours.js",
  "spidey-guide.js",
  "stage.js",
];

let bundled = html.replace(
  '<link rel="stylesheet" href="./base.css" />',
  "<style>\n" + css + "\n  </style>"
);

const scriptBlock = scripts
  .map((name) => {
    const code = fs.readFileSync(path.join(srcDir, name), "utf8");
    return "  <script>\n// === " + name + " ===\n" + code + "\n  </script>";
  })
  .join("\n");

bundled = bundled.replace(
  /<!-- Modular Portfolio Scripts \(v5\) -->[\s\S]*?<script src="\.\/stage\.js"><\/script>/,
  "<!-- Inlined Portfolio Bundle (v3) -->\n" + scriptBlock
);

fs.writeFileSync(outPath, bundled, "utf8");
console.log("Built v5 self-contained bundle:", outPath, "bytes:", Buffer.byteLength(bundled, "utf8"));
