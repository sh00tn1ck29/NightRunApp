import fs from "node:fs/promises";
import path from "node:path";

const layers = ["shared", "entities", "widgets", "pages", "app"];
const root = path.resolve("src");
const errors = [];
async function check(directory) {
  for (const entry of await fs.readdir(directory, { withFileTypes: true })) {
    const file = path.join(directory, entry.name);
    if (entry.isDirectory()) {
      await check(file);
      continue;
    }
    if (!/\.tsx?$/.test(file)) continue;
    const relative = path.relative(root, file).replaceAll("\\", "/");
    const [layer, slice] = relative.split("/");
    const text = await fs.readFile(file, "utf8");
    for (const match of text.matchAll(
      /(?:\bfrom\s*|\bimport\s*\(?\s*)['"]([^'"]+)['"]/g,
    )) {
      const reference = match[1];
      if (!reference.startsWith(".") && !reference.startsWith("@/")) continue;
      const absolute = reference.startsWith("@/")
        ? path.resolve(root, reference.slice(2))
        : path.resolve(path.dirname(file), reference);
      const target = path.relative(root, absolute).replaceAll("\\", "/");
      const [targetLayer, targetSlice, ...segments] = target.split("/");
      if (!layers.includes(layer) || !layers.includes(targetLayer)) continue;
      if (layers.indexOf(targetLayer) > layers.indexOf(layer)) {
        errors.push(`${relative}: upward import ${reference}`);
      } else if (
        targetLayer === layer &&
        targetSlice !== slice &&
        layer !== "shared" &&
        layer !== "app"
      ) {
        errors.push(`${relative}: cross-slice import ${reference}`);
      } else if (
        targetLayer !== layer &&
        targetLayer !== "shared" &&
        segments.length &&
        segments.join("/") !== "index"
      ) {
        errors.push(
          `${relative}: use the public API of ${targetLayer}/${targetSlice}: ${reference}`,
        );
      }
    }
  }
}
await check(root);
if (errors.length) {
  console.error(errors.join("\n"));
  process.exitCode = 1;
} else console.log("FSD layer dependencies and slice public APIs: OK");
