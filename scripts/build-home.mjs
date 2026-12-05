/**
 * Gera a home (index.html) a partir de demos.json.
 * Uso: node scripts/build-home.mjs
 * Nunca edite index.html na mão — ele é arquivo gerado.
 */
import { readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const raiz = join(dirname(fileURLToPath(import.meta.url)), "..");
const cfg = JSON.parse(await readFile(join(raiz, "demos.json"), "utf8"));
const template = await readFile(join(raiz, "site", "home.template.html"), "utf8");

const escapar = (s = "") => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

const publicas = (cfg.demos ?? []).filter((d) => d.status !== "modelo");
// mais recentes primeiro
const linhas = publicas.toReversed().map((d) => {
  const meta = [d.segmento, d.bairro].filter(Boolean).join(" · ");
  const status = "prévia";
  return `      <li data-busca="${escapar([d.nome, d.segmento, d.bairro].filter(Boolean).join(" "))}">
        <a class="item" href="${escapar(d.link)}">
          <span class="item-nome">${escapar(d.nome)}</span>
          <span class="item-status">${status}</span>
          <span class="item-meta">${escapar(meta)}</span>
        </a>
      </li>`;
});

const html = template
  .replaceAll("{{DEMOS_LISTA}}", linhas.join("\n") || '      <li><div class="item-interno"><span class="item-meta">Novas demonstrações em preparação.</span></div></li>')
  .replaceAll("{{TOTAL}}", String(publicas.length))
  .replaceAll("{{ATUALIZADO}}", escapar(cfg.atualizado ?? ""));

await writeFile(join(raiz, "index.html"), html, "utf8");
console.log(`index.html gerado com ${publicas.length} demo(s) pública(s).`);
