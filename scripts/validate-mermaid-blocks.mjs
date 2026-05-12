import { mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { join, relative } from "node:path";

const root = process.cwd();
const outDir = join(root, ".mermaid-tmp");

function walk(dir) {
  const entries = readdirSync(dir, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) {
      if ([".git", "node_modules", ".mermaid-tmp"].includes(entry.name)) continue;
      files.push(...walk(full));
    } else if (entry.isFile() && entry.name.endsWith(".md")) {
      files.push(full);
    }
  }
  return files;
}

function extractMermaidBlocks(markdown) {
  const blocks = [];
  const pattern = /```mermaid\s*\n([\s\S]*?)```/g;
  let match;
  while ((match = pattern.exec(markdown)) !== null) {
    blocks.push(match[1].trim() + "\n");
  }
  return blocks;
}

if (statSync(root).isDirectory()) {
  rmSync(outDir, { recursive: true, force: true });
  mkdirSync(outDir, { recursive: true });
}

let count = 0;
for (const file of walk(root)) {
  const markdown = readFileSync(file, "utf8");
  const blocks = extractMermaidBlocks(markdown);
  blocks.forEach((block, index) => {
    count += 1;
    const safeName = relative(root, file).replace(/[\\/]/g, "__").replace(/[^a-zA-Z0-9_.-]/g, "_");
    writeFileSync(join(outDir, `${safeName}.${index + 1}.mmd`), block, "utf8");
  });
}

console.log(`Extracted ${count} Mermaid block(s).`);
