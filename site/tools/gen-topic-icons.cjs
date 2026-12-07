const fs = require("fs");
const path = require("path");

const dir = "lib/topics";
const files = [
  ...fs
    .readdirSync(dir)
    .filter((f) => f.endsWith(".ts") && f !== "types.ts" && f !== "index.ts")
    .map((f) => path.join(dir, f)),
  "lib/historia.ts",
];

const names = new Set();
for (const file of files) {
  const text = fs.readFileSync(file, "utf8");
  for (const match of text.matchAll(/icon:\s*"([^"]+)"/g)) names.add(match[1]);
}

const lucide = require("lucide-react");
const pascal = (kebab) =>
  kebab
    .split("-")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join("");

const list = [...names].sort();
const missing = list.filter((name) => !lucide[pascal(name)]);

const imports = list.map(pascal).sort();
const body = list.map((name) => `  "${name}": ${pascal(name)},`).join("\n");

const output = `import {
${imports.map((name) => `  ${name},`).join("\n")}
  type LucideIcon,
} from "lucide-react";

/** Mapa de ícones dos tópicos. Nomes vindos de \`lib/topics\` e \`lib/historia\`. */
const icons: Record<string, LucideIcon> = {
${body}
};

export function TopicIcon({ name, size = 20, className }: { name: string; size?: number; className?: string }) {
  const Icon = icons[name] ?? Landmark;
  return <Icon aria-hidden="true" focusable="false" size={size} strokeWidth={1.75} className={className} />;
}
`;

fs.writeFileSync("components/topics/topic-icon.tsx", output, "utf8");
console.log("total de ícones:", list.length);
console.log("faltando no lucide:", missing.join(", ") || "nenhum");
