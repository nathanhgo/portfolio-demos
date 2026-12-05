// Busca e paginação da lista de demos. Sem JavaScript, a lista inteira continua visível.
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
const parametros = new URLSearchParams(location.search);
let pagina = Number.parseInt(parametros.get("p"), 10) || 1;
campo.value = parametros.get("q") ?? "";

function mostrar() {
  const termos = normalizar(campo.value).split(/\s+/).filter(Boolean);
  const achados = itens.filter((li) => termos.every((t) => normalizar(li.dataset.busca).includes(t)));
  const total = Math.max(1, Math.ceil(achados.length / POR_PAGINA));
  pagina = Math.min(Math.max(1, pagina), total);
  const visiveis = new Set(achados.slice((pagina - 1) * POR_PAGINA, pagina * POR_PAGINA));
  for (const li of itens) li.hidden = !visiveis.has(li);

  contagem.textContent = achados.length === 0
    ? "Nenhuma demonstração encontrada. Tente o nome, o ramo ou a cidade."
    : `${achados.length} ${achados.length === 1 ? "demonstração" : "demonstrações"}`;
  paginas.hidden = total === 1;
  anterior.disabled = pagina === 1;
  proxima.disabled = pagina === total;
  posicao.textContent = `Página ${pagina} de ${total}`;

  const url = new URL(location.href);
  campo.value ? url.searchParams.set("q", campo.value) : url.searchParams.delete("q");
  pagina > 1 ? url.searchParams.set("p", pagina) : url.searchParams.delete("p");
  history.replaceState(null, "", url);
}

campo.addEventListener("input", () => { pagina = 1; mostrar(); });
paginas.addEventListener("click", (ev) => {
  const botao = ev.target.closest("button[data-passo]");
  if (!botao) return;
  pagina += Number(botao.dataset.passo);
  mostrar();
  controles.scrollIntoView({ block: "start" });
});

controles.hidden = false;
mostrar();
