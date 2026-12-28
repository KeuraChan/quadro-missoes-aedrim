"use strict";

const TIPOS = ["contrato", "cacada", "procurado", "fragmento"];
const CHAMADA = { cacada: "Caçada", procurado: "Procurado" };
// letra inicial de cada tipo, em % da largura do papel; ajustar() diminui até caber
const LETRA = { contrato: 11, cacada: 10.5, procurado: 10.5, fragmento: 7.6 };
const LETRA_MINIMA = 3;
const FONTES = ["500 16px 'Grenze Gotisch'", "600 16px 'Grenze Gotisch'", "16px 'Pirata One'",
  "italic 16px Fondamento", "16px 'Mrs Saint Delafield'"];

const FOLGA_DO_CLIQUE = 6; // em pixels; menos que isso é clique, não arrasto
const EM_SEQUENCIA = matchMedia("(max-width: 760px) and (orientation: portrait)"); // igual ao style.css
let camada = 0;

const area = document.getElementById("area");
const aviso = document.getElementById("aviso");
const leitura = document.getElementById("leitura");
const leituraPapel = document.getElementById("leitura-papel");

function el(tag, classe, ...filhos) {
  const e = document.createElement(tag);
  if (classe) e.className = classe;
  e.append(...filhos);
  return e;
}

function figura(src, classe) {
  const i = el("img", classe);
  i.src = src;
  i.alt = "";
  i.draggable = false;
  return i;
}

const texto = (v) => (typeof v === "string" ? v.trim() : "");

function numero(v, padrao, min, max) {
  const n = Number(v ?? padrao);
  return Math.min(max, Math.max(min, Number.isFinite(n) ? n : padrao));
}

/** Deixa a missão com todos os campos, ou devolve null se estiver oculta ou não der para mostrar. */
function preparar(m) {
  if (!m || m.oculta === true || !TIPOS.includes(m.tipo)) return null;
  return {
    id: String(m.id ?? ""),
    tipo: m.tipo,
    titulo: texto(m.titulo),
    texto: texto(m.texto),
    contato: texto(m.contato),
    recompensas: (Array.isArray(m.recompensas) ? m.recompensas : []).map(texto).filter(Boolean),
    imagem: texto(m.imagem),
    selo: m.selo === true,
    x: numero(m.x, 50, 0, 100),
    y: numero(m.y, 50, 0, 100),
    tamanho: numero(m.tamanho, 1, 0.5, 2),
    giro: numero(m.giro, 0, -180, 180),
  };
}

/** Sorteio fixo por missão, para o rasgo do fragmento ser sempre o mesmo. */
function sorteio(semente) {
  let h = 2166136261;
  for (const c of semente) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return () => {
    h = (h + 0x6d2b79f5) | 0;
    let t = Math.imul(h ^ (h >>> 15), 1 | h);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function rasgar(folha, sombra, id) {
  const r = sorteio(id);
  const pontos = [];
  const N = 16;
  for (let i = 0; i <= N; i++) pontos.push([(i / N) * 100, r() * 8]);
  for (let i = 1; i < 6; i++) pontos.push([100 - r() * 3, (i / 6) * 100]);
  for (let i = N; i >= 0; i--) pontos.push([(i / N) * 100, 100 - r() * 8]);
  for (let i = 5; i > 0; i--) pontos.push([r() * 3, (i / 6) * 100]);
  folha.style.clipPath = sombra.style.clipPath = `polygon(${pontos.map(([x, y]) => `${x.toFixed(1)}% ${y.toFixed(1)}%`).join(",")})`;
  folha.style.setProperty("--corte", `${Math.round(30 + r() * 40)}% ${Math.round(20 + r() * 60)}%`);
}

const falarCom = (m) => (m.contato ? `Falar com ${m.contato.replace(/\.$/, "")}.` : "");

function listaRecompensas(m) {
  const lista = el("span", "recompensas", ...m.recompensas.map((r) => el("span", "", r)));
  if (m.recompensas.length === 1 && m.recompensas[0].length <= 12) lista.classList.add("unica");
  return lista;
}

function retrato(m) {
  const vazio = () => el("span", "retrato sem-retrato", "?");
  if (!m.imagem) return vazio();
  const img = figura(m.imagem, "retrato");
  img.addEventListener("error", () => img.replaceWith(vazio()), { once: true });
  return img;
}

function criarPapel(m) {
  const cartaz = m.tipo in CHAMADA;
  const miolo = el("span", "miolo");
  const por = (classe, conteudo) => conteudo && miolo.append(el("span", classe, conteudo));

  if (cartaz) {
    por("chamada", CHAMADA[m.tipo]);
    miolo.append(retrato(m));
    por("titulo", m.titulo);
    por("texto", [m.texto, falarCom(m)].filter(Boolean).join("\n"));
    if (m.recompensas.length) miolo.append(listaRecompensas(m));
  } else if (m.tipo === "contrato") {
    por("titulo", m.titulo);
    por("texto", [m.texto, falarCom(m)].filter(Boolean).join("\n"));
    if (m.recompensas.length) miolo.append(listaRecompensas(m));
  } else {
    por("texto", m.texto);
    miolo.append(el("span", "pe", listaRecompensas(m), el("span", "assinatura", m.contato)));
  }
  if (m.selo && m.tipo !== "fragmento") miolo.append(figura("img/selo.png", "selo"));

  const folha = el("span", "folha", figura("img/marca.png", "marca"), miolo);
  const sombra = el("span");
  if (m.tipo === "fragmento") rasgar(folha, sombra, m.id);

  const papel = el("button", `papel ${m.tipo}${cartaz ? " cartaz" : ""}`, el("span", "sombra", sombra), folha);
  papel.type = "button";
  for (const v of ["x", "y", "tamanho", "giro"]) papel.style.setProperty(`--${v}`, m[v]);
  papel.style.setProperty("--f", LETRA[m.tipo]);
  papel.dataset.letra = LETRA[m.tipo];
  folha.append(el("span", "prego"));
  return papel;
}

function ajustar(papel) {
  const miolo = papel.querySelector(".miolo");
  // Soma as caixas em vez de usar scrollHeight, que conta também as voltas da letra da assinatura.
  const cabe = () => {
    const c = getComputedStyle(miolo);
    const itens = [...miolo.children].filter((e) => getComputedStyle(e).position !== "absolute");
    const altura = itens.reduce((t, e) => t + e.offsetHeight, 0) + parseFloat(c.rowGap) * (itens.length - 1);
    const livre = miolo.clientHeight - parseFloat(c.paddingTop) - parseFloat(c.paddingBottom);
    return altura <= livre + 1 && miolo.scrollWidth <= miolo.clientWidth + 1;
  };
  papel.classList.remove("apertado");
  for (let f = Number(papel.dataset.letra); f >= LETRA_MINIMA; f -= 0.3) {
    papel.style.setProperty("--f", f.toFixed(1));
    if (cabe()) return;
  }
  papel.classList.add("apertado");
}

const ajustarTodos = () => area.querySelectorAll(".papel").forEach(ajustar);

function abrir(m) {
  const papel = criarPapel(m);
  leituraPapel.replaceChildren(papel);
  leitura.showModal();
  ajustar(papel);
}

/**
 * Deixa arrastar o papel pelo quadro. Vale só para quem está vendo: ao recarregar, tudo volta ao lugar.
 * No celular em pé os papéis ficam em sequência e o dedo rola a página, então ali não se arrasta.
 */
function arrastavel(papel, m) {
  let inicio = null;
  let arrastou = false;

  papel.addEventListener("pointerdown", (e) => {
    if (e.button !== 0 || !e.isPrimary || EM_SEQUENCIA.matches) return;
    arrastou = false;
    inicio = { id: e.pointerId, px: e.clientX, py: e.clientY, x: m.x, y: m.y };
    papel.setPointerCapture(e.pointerId); // já aqui, para um puxão rápido não escapar do papel
  });

  papel.addEventListener("pointermove", (e) => {
    if (!inicio || e.pointerId !== inicio.id) return;
    const dx = e.clientX - inicio.px;
    const dy = e.clientY - inicio.py;
    if (!arrastou) {
      if (Math.hypot(dx, dy) < FOLGA_DO_CLIQUE) return;
      arrastou = true;
      papel.classList.add("arrastando");
      papel.style.zIndex = ++camada;
    }
    const quadro = area.getBoundingClientRect();
    m.x = numero(inicio.x + (dx / quadro.width) * 100, m.x, 0, 100);
    m.y = numero(inicio.y + (dy / quadro.height) * 100, m.y, 0, 100);
    papel.style.setProperty("--x", m.x);
    papel.style.setProperty("--y", m.y);
  });

  const soltar = (e) => {
    if (!inicio || e.pointerId !== inicio.id) return;
    inicio = null;
    papel.classList.remove("arrastando");
    setTimeout(() => { arrastou = false; }); // depois do clique que o navegador dispara ao soltar
  };
  papel.addEventListener("pointerup", soltar);
  papel.addEventListener("pointercancel", soltar);

  // soltar o papel não é clicar nele
  papel.addEventListener("click", (e) => {
    if (arrastou) e.stopImmediatePropagation();
  }, { capture: true });
}

function montar(lista) {
  const missoes = (Array.isArray(lista) ? lista : []).map(preparar).filter(Boolean);
  area.replaceChildren(...missoes.map((m) => {
    const papel = criarPapel(m);
    papel.addEventListener("click", () => {
      Som.arrancar();
      abrir(m);
    });
    arrastavel(papel, m);
    return papel;
  }));
  if (!missoes.length) avisar("Nenhuma missão no quadro por enquanto.");
  ajustarTodos();
  // as letras góticas chegam depois; só com elas a medida final vale
  Promise.allSettled(FONTES.map((f) => document.fonts.load(f, "Çã"))).then(ajustarTodos);
}

function avisar(mensagem) {
  aviso.textContent = mensagem;
  aviso.hidden = false;
}

leitura.addEventListener("click", () => leitura.close());

let espera;
addEventListener("resize", () => {
  clearTimeout(espera);
  espera = setTimeout(ajustarTodos, 150);
});

// O número no endereço muda a cada minuto, para o navegador não segurar missões antigas.
const dados = document.createElement("script");
dados.src = `data/missoes.js?t=${Math.floor(Date.now() / 60000)}`;
dados.onload = () => montar(window.MISSOES);
dados.onerror = () => avisar("Não foi possível carregar as missões. Tente recarregar a página.");
document.head.append(dados);
