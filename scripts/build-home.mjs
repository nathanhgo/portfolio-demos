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
const dataBr = (iso = "") => iso.split("-").reverse().join("/");
// mais recentes primeiro; no mesmo dia, a última registrada vem antes
const ordenadas = publicas.toReversed().sort((a, b) => (b.data ?? "").localeCompare(a.data ?? ""));
const linhas = ordenadas.map((d) => {
  const [cidade = "", uf = ""] = (d.bairro ?? "").split(",").map((s) => s.trim());
  const busca = [d.nome, d.segmento, d.bairro].filter(Boolean).join(" ");
  return `      <li data-busca="${escapar(busca)}" data-nome="${escapar(d.nome)}" data-cidade="${escapar(cidade)}" data-uf="${escapar(uf)}" data-data="${escapar(d.data)}">
        <a class="item" href="${escapar(d.link)}">
          <span class="item-nome">${escapar(d.nome)}</span>
          <span class="item-meta">${escapar(d.segmento)}</span>
          <span class="item-local">${escapar(d.bairro)}</span>
          <time class="item-data" datetime="${escapar(d.data)}">${escapar(dataBr(d.data))}</time>
        </a>
      </li>`;
});

const html = template
  .replaceAll("{{DEMOS_LISTA}}", linhas.join("\n") || '      <li><div class="item-interno"><span class="item-meta">Novas demonstrações em preparação.</span></div></li>')
  .replaceAll("{{TOTAL}}", String(publicas.length))
  .replaceAll("{{ATUALIZADO}}", escapar(cfg.atualizado ?? ""));

await writeFile(join(raiz, "index.html"), html, "utf8");
console.log(`index.html gerado com ${publicas.length} demo(s) pública(s).`);
