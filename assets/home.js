// Busca, filtros, ordenação e paginação da lista de demos. Sem JavaScript, a lista inteira continua visível.
const POR_PAGINA = 10;
const lista = document.querySelector("#lista-demos");
const itens = [...lista.querySelectorAll("li[data-busca]")];
const controles = document.querySelector("#busca-controles");
const campo = document.querySelector("#busca");
const contagem = document.querySelector("#busca-contagem");
const paginas = document.querySelector("#paginacao");
const anterior = paginas.querySelector("[data-passo='-1']");
const proxima = paginas.querySelector("[data-passo='1']");
const posicao = paginas.querySelector("#pagina-atual");

const normalizar = (s) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
const filtroUf = document.querySelector("#filtro-uf");
const filtroCidade = document.querySelector("#filtro-cidade");
const filtroData = document.querySelector("#filtro-data");
const ordem = document.querySelector("#ordem");
const limpar = document.querySelector("#limpar");
// nome do parâmetro na URL, campo e valor padrão
const campos = [["q", campo, ""], ["uf", filtroUf, ""], ["cidade", filtroCidade, ""], ["data", filtroData, ""], ["ordem", ordem, "recentes"]];

const comparar = (a, b) => a.localeCompare(b, "pt-BR");
const unicos = (valores) => [...new Set(valores)].filter(Boolean).sort(comparar);
const dataBr = (iso) => iso.split("-").reverse().join("/");
const local = (li) => `${li.dataset.cidade}, ${li.dataset.uf}`;
// itens chegam do build do mais recente para o mais antigo
const posicaoOriginal = new Map(itens.map((li, i) => [li, i]));
const ordens = {
  recentes: (a, b) => posicaoOriginal.get(a) - posicaoOriginal.get(b),
  antigas: (a, b) => posicaoOriginal.get(b) - posicaoOriginal.get(a),
  nome: (a, b) => comparar(a.dataset.nome, b.dataset.nome),
  cidade: (a, b) => comparar(local(a), local(b)) || comparar(a.dataset.nome, b.dataset.nome),
};

function opcoes(select, valores, rotulo = (v) => v) {
  const atual = select.value;
  select.length = 1; // mantém "Todos"
  for (const v of valores) select.add(new Option(rotulo(v), v));
  select.value = valores.includes(atual) ? atual : "";
}

// com um estado escolhido, só aparecem as cidades dele
function atualizarCidades() {
  const doEstado = itens.filter((li) => !filtroUf.value || li.dataset.uf === filtroUf.value);
  opcoes(filtroCidade, unicos(doEstado.map(local)));
}

opcoes(filtroUf, unicos(itens.map((li) => li.dataset.uf)));
atualizarCidades();
opcoes(filtroData, unicos(itens.map((li) => li.dataset.data)).reverse(),
  (d) => `${dataBr(d)} (${itens.filter((li) => li.dataset.data === d).length})`);

const parametros = new URLSearchParams(location.search);
let pagina = Number.parseInt(parametros.get("p"), 10) || 1;
for (const [nome, el, padrao] of campos) {
  el.value = parametros.get(nome) ?? padrao;
  if (el.tagName === "SELECT" && el.selectedIndex < 0) el.value = padrao; // valor inválido na URL
  if (el === filtroUf) atualizarCidades();
}

function mostrar() {
  const termos = normalizar(campo.value).split(/\s+/).filter(Boolean);
  const achados = itens.filter((li) =>
    termos.every((t) => normalizar(li.dataset.busca).includes(t)) &&
    (!filtroUf.value || li.dataset.uf === filtroUf.value) &&
    (!filtroCidade.value || local(li) === filtroCidade.value) &&
    (!filtroData.value || li.dataset.data === filtroData.value)
  ).sort(ordens[ordem.value]);
  lista.append(...achados);
  const total = Math.max(1, Math.ceil(achados.length / POR_PAGINA));
  pagina = Math.min(Math.max(1, pagina), total);
  const visiveis = new Set(achados.slice((pagina - 1) * POR_PAGINA, pagina * POR_PAGINA));
  for (const li of itens) li.hidden = !visiveis.has(li);

  contagem.textContent = achados.length === 0
    ? "Nenhuma demonstração encontrada. Mude a busca ou limpe os filtros."
    : `${achados.length} ${achados.length === 1 ? "demonstração" : "demonstrações"}`;
  paginas.hidden = total === 1;
  anterior.disabled = pagina === 1;
  proxima.disabled = pagina === total;
  posicao.textContent = `Página ${pagina} de ${total}`;

  limpar.hidden = campos.every(([, el, padrao]) => el.value === padrao);
  const url = new URL(location.href);
  for (const [nome, el, padrao] of campos) el.value === padrao ? url.searchParams.delete(nome) : url.searchParams.set(nome, el.value);
  pagina > 1 ? url.searchParams.set("p", pagina) : url.searchParams.delete("p");
  history.replaceState(null, "", url);
}

function filtrar() { pagina = 1; mostrar(); }
campo.addEventListener("input", filtrar);
filtroUf.addEventListener("change", () => { atualizarCidades(); filtrar(); });
for (const el of [filtroCidade, filtroData, ordem]) el.addEventListener("change", filtrar);
limpar.addEventListener("click", () => {
  for (const [, el, padrao] of campos) el.value = padrao;
  atualizarCidades();
  filtrar();
});
paginas.addEventListener("click", (ev) => {
  const botao = ev.target.closest("button[data-passo]");
  if (!botao) return;
  pagina += Number(botao.dataset.passo);
  mostrar();
  controles.scrollIntoView({ block: "start" });
});

controles.hidden = false;
mostrar();
