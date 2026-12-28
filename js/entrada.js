"use strict";

// Portas da taverna, botão de silenciar e barra de volume.
(() => {
  const TEMPO_DA_ENTRADA = 2400; // portas + aproximação; os tempos ficam no :root do style.css
  const corpo = document.body;
  const quadro = document.getElementById("quadro");
  const taverna = document.getElementById("taverna");

  // com as portas fechadas, o teclado não alcança os papéis atrás delas
  quadro.inert = true;

  document.getElementById("entrar").addEventListener("click", () => {
    Som.iniciar();
    quadro.inert = false;
    taverna.inert = true;
    corpo.classList.add("entrando");
    // um quadro depois, para a transição da aproximação já estar valendo
    requestAnimationFrame(() => {
      taverna.classList.add("aberta");
      corpo.classList.remove("na-taverna");
    });
    const parado = matchMedia("(prefers-reduced-motion: reduce)").matches;
    setTimeout(() => corpo.classList.remove("entrando"), parado ? 60 : TEMPO_DA_ENTRADA);
  }, { once: true });

  const silenciar = document.getElementById("silenciar");
  silenciar.addEventListener("click", () => {
    const mudo = Som.alternarMudo();
    silenciar.classList.toggle("mudo", mudo);
    silenciar.setAttribute("aria-pressed", String(mudo));
  });

  const barra = document.getElementById("volume");
  const pintar = () => barra.style.setProperty("--nivel", `${barra.value}%`);
  barra.value = Math.round(Som.volume() * 100);
  pintar();
  barra.addEventListener("input", () => {
    Som.definirVolume(barra.value / 100);
    pintar();
  });
})();
