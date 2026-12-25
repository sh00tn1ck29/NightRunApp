import fs from "node:fs/promises";
import { gzipSync } from "node:zlib";

const manifest = JSON.parse(
  await fs.readFile("dist/.vite/manifest.json", "utf8"),
);
const entry = Object.keys(manifest).find((key) => manifest[key].isEntry);
function collect(key, seen = new Set()) {
  if (seen.has(key)) return seen;
  seen.add(key);
  for (const dependency of manifest[key]?.imports ?? [])
    collect(dependency, seen);
  return seen;
}
async function size(keys) {
  let bytes = 0;
  let gzip = 0;
  for (const key of keys) {
    if (!manifest[key]?.file.endsWith(".js")) continue;
    const data = await fs.readFile(`dist/${manifest[key].file}`);
    bytes += data.length;
    gzip += gzipSync(data).length;
  }
  return { kB: +(bytes / 1000).toFixed(2), gzipKB: +(gzip / 1000).toFixed(2) };
}
const report = {
  entry: await size(collect(entry)),
  routes: {},
  allJavaScript: await size(Object.keys(manifest)),
};
for (const key of Object.keys(manifest).filter(
  (key) => key.startsWith("src/pages/") && manifest[key].isDynamicEntry,
)) {
  report.routes[key] = await size(
    new Set([...collect(entry), ...collect(key)]),
  );
}
console.log(JSON.stringify(report, null, 2));
