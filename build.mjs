import { cp, lstat, mkdir, realpath, rm } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const source = await realpath(fileURLToPath(new URL(".", import.meta.url)));
const output = join(source, "dist");
const previous = await lstat(output).catch(error => {
  if (error.code !== "ENOENT") throw error;
});
if (previous) {
  if (dirname(output) !== source || !previous.isDirectory() || previous.isSymbolicLink() || await realpath(output) !== output) {
    throw new Error("Expected dist to be a regular directory inside this project.");
  }
  await rm(output, { recursive: true });
}

await mkdir(output);
for (const entry of ["index.html", "style.css", "app.js", "locales.js", "assets"]) {
  await cp(join(source, entry), join(output, entry), { recursive: true });
}

