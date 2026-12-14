const fs = require("fs"), path = require("path");
const t = fs.readFileSync("data.js", "utf8");
const j = JSON.parse(t.slice("gdjs.projectData = ".length, t.length - ";\ngdjs.runtimeGameOptions = {};\n".length));
const g = j.resources.resources.filter((r) => r.kind === "image");
const hilang = g.filter((r) => !fs.existsSync(r.file));
const nama = new Set(hilang.map((r) => r.name));
const dipakaiScene = new Set();
for (const l of j.layouts) for (const u of l.usedResources || []) dipakaiScene.add(u.name);
const dipakaiAnim = new Set();
for (const l of j.layouts) for (const o of l.objects || []) for (const a of o.animations || []) for (const d of a.directions || []) for (const s of d.sprites || []) {
  const im = s && s.image; const n = typeof im === "string" ? im : im && im.name; if (n) dipakaiAnim.add(n);
}
console.log("hilang:", hilang.length, "| di usedResources:", [...nama].filter((n) => dipakaiScene.has(n)).length,
  "| di animasi:", [...nama].filter((n) => dipakaiAnim.has(n)).length);
// cari berkas senama di subfolder mana pun
const peta = new Map();
(function jelajah(d) { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) jelajah(p); else if (!peta.has(e.name)) peta.set(e.name, []); } })(".");
const ketemu = hilang.filter((r) => peta.has(path.basename(r.file)));
console.log("ada di subfolder:", ketemu.length, ketemu.slice(0, 6).map((r) => r.file));
