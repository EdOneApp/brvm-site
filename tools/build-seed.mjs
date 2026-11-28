// Convertit l'instantané embarqué historique (legacy/assets/data-seed.js) en JSON
// pour le site Next.js. Ne modifie rien côté backend.
import fs from "node:fs";
import vm from "node:vm";
const src = fs.readFileSync(new URL("../legacy/assets/data-seed.js", import.meta.url), "utf8");
const ctx = { window: {} };
vm.createContext(ctx);
vm.runInContext(src, ctx);
fs.writeFileSync(new URL("../src/data/seed.json", import.meta.url), JSON.stringify(ctx.window.BRVM_SEED));
console.log("seed ok", Object.keys(ctx.window.BRVM_SEED.actions).length, "actions");
