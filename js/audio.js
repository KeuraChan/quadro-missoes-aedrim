"use strict";

/**
 * Música da taverna e som do papel, com as mesmas regras do quadro de tempo livre
 * (js/audio.js do quadroMissoesRevival).
 *
 * As músicas tocam direto daquele site, sem cópia neste repositório. Se um arquivo
 * mudar de nome lá, troque aqui também; enquanto isso, o site pula para outra faixa.
 */
const Som = (() => {
  const PASTA = "https://keurachan.github.io/quadroMissoesRevival/music/";
  const MUSICAS = [
    "kaazoom-embers-on-the-flagstone-full-version-medieval-tavern-rpg-music-616112.mp3",
    "turning_pages-pure-tavern-not-lo-fi-483972.mp3",
    "Creep (Bardcore Medieval Style with Vocals).mp3",
    "Metallica - Nothing Else Matters - Medieval Style - Bardcore.mp3",
    "My Chemical Romance - I'm Not Okay (I Promise) [Medieval Style Cover Bardcore].mp3",
    "Pumped Up Kicks (Bardcore Medieval Style with Vocals - Original by Cornelius Link).mp3",
    "System of a Down - Toxicity - Medieval Style - Bardcore.mp3",
  ];

  // A chave é a mesma do outro quadro: como os dois sites ficam no mesmo endereço,
  // o volume escolhido em um vale no outro.
  const CHAVE_VOLUME = "quadroMissoes.volumeMusica";
  const PROPORCAO_EFEITOS = 0.63; // volume dos efeitos em relação ao da música

  let volume = 0.35;
  try {
    const salvo = parseFloat(localStorage.getItem(CHAVE_VOLUME));
    if (salvo >= 0 && salvo <= 1) volume = salvo;
  } catch { /* sem armazenamento: fica o volume padrão */ }

  let musica = null;
  let subida = null;
  let ultima = -1;
  let falhas = 0;
  let mudo = false;
  let ctx = null;

  function sortear() {
    let i;
    do i = Math.floor(Math.random() * MUSICAS.length); while (i === ultima);
    ultima = i;
    return i;
  }

  // Entrada suave, em 1,8 segundo
  function aumentar() {
    clearInterval(subida);
    let n = 0;
    subida = setInterval(() => {
      n++;
      musica.volume = Math.min(volume, (volume / 30) * n);
      if (n >= 30) clearInterval(subida);
    }, 60);
  }

  function tocar(doMeio) {
    musica.src = PASTA + encodeURIComponent(MUSICAS[sortear()]);
    musica.volume = 0;
    if (doMeio) {
      musica.addEventListener("loadedmetadata", () => {
        // evita os últimos 20% para não cair logo no final
        if (isFinite(musica.duration)) musica.currentTime = Math.random() * musica.duration * 0.8;
      }, { once: true });
    }
    musica.play()?.catch(() => {}); // o navegador pode bloquear; sem erro na tela
    aumentar();
  }

  return {
    /** Chamar dentro de um clique: os navegadores só deixam tocar assim. */
    iniciar() {
      if (!musica) {
        musica = new Audio();
        musica.muted = mudo;
        musica.addEventListener("playing", () => { falhas = 0; });
        musica.addEventListener("ended", () => tocar(false));
        musica.addEventListener("error", () => {
          if (++falhas < MUSICAS.length) tocar(false);
        });
      }
      tocar(true);
    },

    volume: () => volume,

    definirVolume(v) {
      volume = Math.min(1, Math.max(0, v));
      clearInterval(subida); // mexer na barra durante a entrada suave vale na hora
      if (musica) musica.volume = volume;
      try {
        localStorage.setItem(CHAVE_VOLUME, String(volume));
      } catch { /* sem armazenamento: vale só nesta visita */ }
    },

    alternarMudo() {
      mudo = !mudo;
      if (musica) musica.muted = mudo;
      return mudo;
    },

    /** Papel sendo arrancado do prego, gerado na hora. */
    arrancar() {
      const nivel = volume * PROPORCAO_EFEITOS;
      if (mudo || nivel === 0) return;
      try {
        ctx ??= new AudioContext();
        if (ctx.state === "suspended") ctx.resume();
        const agora = ctx.currentTime;
        const dur = 0.45;

        // ruído crepitante: estalos irregulares, mais fortes no começo
        const buffer = ctx.createBuffer(1, Math.floor(ctx.sampleRate * dur), ctx.sampleRate);
        const dados = buffer.getChannelData(0);
        for (let i = 0; i < dados.length; i++) {
          const estalo = Math.random() < 0.08 ? 1 : 0.25;
          dados[i] = (Math.random() * 2 - 1) * estalo * (1 - i / dados.length) ** 1.6;
        }
        const papel = ctx.createBufferSource();
        papel.buffer = buffer;
        const filtro = ctx.createBiquadFilter();
        filtro.type = "bandpass";
        filtro.Q.value = 0.8;
        filtro.frequency.setValueAtTime(1800, agora);
        filtro.frequency.exponentialRampToValueAtTime(4200, agora + dur);
        const ganho = ctx.createGain();
        ganho.gain.value = nivel;

        // o prego saindo
        const prego = ctx.createOscillator();
        prego.type = "triangle";
        prego.frequency.setValueAtTime(900, agora);
        prego.frequency.exponentialRampToValueAtTime(300, agora + 0.06);
        const ganhoPrego = ctx.createGain();
        ganhoPrego.gain.setValueAtTime(nivel * 0.3, agora);
        ganhoPrego.gain.exponentialRampToValueAtTime(0.001, agora + 0.08);

        papel.connect(filtro).connect(ganho).connect(ctx.destination);
        prego.connect(ganhoPrego).connect(ctx.destination);
        papel.start();
        prego.start();
        prego.stop(agora + 0.1);
      } catch { /* sem áudio disponível: segue sem som */ }
    },
  };
})();
