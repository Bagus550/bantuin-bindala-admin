import { createHash } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";

const bundlePath = "./src/bundle.js";
const indexPath = "./index.html";
const bundle = await readFile(bundlePath);
const hash = createHash("sha256").update(bundle).digest("hex").slice(0, 10);
const index = await readFile(indexPath, "utf8");
const updated = index.replace(
  /(<script src="\.\/src\/bundle\.js\?v=)[^"]*("><\/script>)/,
  `$1${hash}$2`,
);

await writeFile(indexPath, updated);
