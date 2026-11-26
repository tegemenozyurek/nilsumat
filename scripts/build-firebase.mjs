// Firebase Hosting (nilsumat.web.app) için build: kökten yayın (basePath yok)
// ve Next.js static export'un bıraktığı RSC dosya adı uyuşmazlığını düzeltir.
import { execSync } from "node:child_process";
import { copyFileSync, existsSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";

execSync("npx next build", {
  stdio: "inherit",
  env: { ...process.env, BASE_PATH: "" },
});

// Tarayıcı "__next.<seg>.__PAGE__.txt" ister, export ise "__next.<seg>/__PAGE__.txt" yazar.
function fix(dir) {
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    if (!statSync(full).isDirectory()) continue;
    if (name.startsWith("__next.")) {
      for (const inner of readdirSync(full)) {
        const src = join(full, inner);
        const dest = join(dir, `${name}.${inner}`);
        if (statSync(src).isFile() && !existsSync(dest)) copyFileSync(src, dest);
      }
    }
    fix(full);
  }
}
fix("out");
console.log("✓ Firebase export hazır (out/)");
