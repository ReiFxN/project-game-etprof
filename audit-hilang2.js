const fs = require("fs");
const t = fs.readFileSync("data.js", "utf8");
const j = JSON.parse(t.slice("gdjs.projectData = ".length, t.length - ";\ngdjs.runtimeGameOptions = {};\n".length));
const g = new Set(j.resources.resources.filter((r) => r.kind === "image" && !fs.existsSync(r.file)).map((r) => r.name));
for (const l of j.layouts) {
  const kena = (l.usedResources || []).filter((u) => g.has(u.name)).length;
  if (kena) console.log(kena, "di", l.name, "| total usedResources:", (l.usedResources || []).length);
}
console.log("--- objek beranimasi rusak:");
const per = new Map();
for (const l of j.layouts) for (const o of l.objects || []) {
  let n = 0;
  for (const a of o.animations || []) for (const d of a.directions || []) for (const s of d.sprites || []) {
    const im = s && s.image; const nm = typeof im === "string" ? im : im && im.name; if (nm && g.has(nm)) n++;
  }
  if (n) per.set(l.name + " / " + o.name, n);
}
console.log([...per].map(([k, v]) => v + " " + k).join("\n"));
