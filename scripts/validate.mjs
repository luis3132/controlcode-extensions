// Revisa el repositorio antes de publicar: que cada carpeta de registry.json tenga un
// extension.json válido, que los ids no se repitan y que todo el JavaScript compile.
// Sin dependencias: `node scripts/validate.mjs`.
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const errors = [];
const fail = (msg) => errors.push(msg);

const registry = JSON.parse(fs.readFileSync(path.join(root, "registry.json"), "utf8"));
if (!Array.isArray(registry.extensions)) fail("registry.json: falta 'extensions'");

const ids = new Map();
const listed = new Set();
for (const entry of registry.extensions ?? []) {
  const rel = typeof entry === "string" ? entry : entry.path;
  if (!rel || rel.includes("..") || path.isAbsolute(rel)) {
    fail(`registry.json: ruta no válida '${rel}'`);
    continue;
  }
  listed.add(rel);
  const dir = path.join(root, rel);
  let m;
  try {
    m = JSON.parse(fs.readFileSync(path.join(dir, "extension.json"), "utf8"));
  } catch (e) {
    fail(`${rel}/extension.json: ${e.message}`);
    continue;
  }
  if (!/^[a-z0-9-]+\.[a-z0-9-]+$/.test(m.id ?? "")) fail(`${rel}: id no válido '${m.id}'`);
  if (ids.has(m.id)) fail(`${rel}: el id ${m.id} ya lo usa ${ids.get(m.id)}`);
  ids.set(m.id, rel);
  if (!/^\d+\.\d+\.\d+/.test(m.version ?? "")) fail(`${rel}: version no válida '${m.version}'`);
  if (!m.name) fail(`${rel}: falta name`);
  if (!m.description) fail(`${rel}: falta description (es lo que se ve en el catálogo)`);
  if (!fs.existsSync(path.join(dir, "README.md"))) fail(`${rel}: falta README.md`);
  if (m.icon && (!m.icon.endsWith(".svg") || !fs.existsSync(path.join(dir, m.icon)))) fail(`${rel}: el logo ${m.icon} no existe o no es un SVG`);
  const c = m.contributes ?? {};
  for (const v of c.views ?? []) {
    for (const file of [v.entry, v.icon].filter(Boolean)) {
      if (!fs.existsSync(path.join(dir, file))) fail(`${rel}: la vista ${v.id} apunta a ${file}, que no existe`);
    }
  }
  const program = (spec) => (typeof spec === "string" ? [spec] : Object.values(spec ?? {}));
  for (const cmd of [...program(m.backend?.command), ...(c.languages ?? []).flatMap((l) => program(l.server?.command))]) {
    if (cmd.includes("/") && !fs.existsSync(path.join(dir, cmd))) fail(`${rel}: el programa ${cmd} no existe`);
  }
  for (const arg of [...(m.backend?.args ?? []), ...(c.languages ?? []).flatMap((l) => l.server?.args ?? [])]) {
    const file = typeof arg === "string" && arg.startsWith("${extensionDir}/") ? arg.slice("${extensionDir}/".length) : null;
    if (file && !fs.existsSync(path.join(dir, file))) fail(`${rel}: el argumento ${arg} apunta a un archivo que no existe`);
  }
}

// Una carpeta con extension.json que no está en registry.json no se ve en la app.
for (const name of fs.readdirSync(root)) {
  if (fs.existsSync(path.join(root, name, "extension.json")) && !listed.has(name)) fail(`${name} no está en registry.json`);
}

// Todo el JavaScript tiene que compilar.
const walk = (dir) =>
  fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.name === "node_modules" || e.name.startsWith(".") ? [] : e.isDirectory() ? walk(path.join(dir, e.name)) : [path.join(dir, e.name)],
  );
for (const file of walk(root).filter((f) => /\.(mjs|js)$/.test(f))) {
  try {
    execFileSync(process.execPath, ["--check", file], { stdio: "pipe" });
  } catch (e) {
    fail(`${path.relative(root, file)}: ${String(e.stderr).trim().split("\n").slice(0, 4).join(" ")}`);
  }
}

if (errors.length) {
  for (const e of errors) console.error(`✗ ${e}`);
  process.exit(1);
}
console.log(`✓ ${ids.size} extensiones válidas`);
