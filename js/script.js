const acoes = {
  local: {
    mapa: true
  },
  confirmar: {
    tela: true
  },
  manual: {
    imagem: "assets/manual.jpeg",
    alt: "Manual do convidado"
  },
  sugestao: {
    imagem: "assets/sugestao.jpeg",
    alt: "Sugestão de presentes"
  }
};

const modal = document.getElementById("modal");
const modalImagem = document.getElementById("modal-imagem");

function linkMapa() {
  const local = encodeURIComponent("Normandia Recepções e Eventos");
  const ua = navigator.userAgent;

  if (/iPhone|iPad|iPod/.test(ua)) return `maps://?q=${local}`;
  if (/Android/.test(ua)) return `geo:0,0?q=${local}`;
  return `https://www.google.com/maps/search/?api=1&query=${local}`;
}

document.querySelectorAll(".botao img").forEach((imagem) => {
  imagem.addEventListener("error", () => {
    if (!imagem.dataset.tentativa) {
      imagem.dataset.tentativa = "1";
      imagem.src = `${imagem.getAttribute("src")}?v=2`;
      return;
    }
    imagem.closest(".botao").classList.add("sem-imagem");
  });
});

function tocarMagica() {
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return;

  const contexto = new AudioCtx();
  const notas = [659.25, 830.61, 987.77, 1318.51, 1661.22, 1975.53];
  const agora = contexto.currentTime;

  notas.forEach((frequencia, indice) => {
    const oscilador = contexto.createOscillator();
    const ganho = contexto.createGain();
    const inicio = agora + indice * 0.09;

    oscilador.type = "sine";
    oscilador.frequency.setValueAtTime(frequencia, inicio);
    ganho.gain.setValueAtTime(0.0001, inicio);
    ganho.gain.exponentialRampToValueAtTime(0.18, inicio + 0.02);
    ganho.gain.exponentialRampToValueAtTime(0.0001, inicio + 1.2);

    oscilador.connect(ganho);
    ganho.connect(contexto.destination);
    oscilador.start(inicio);
    oscilador.stop(inicio + 1.3);
  });

  setTimeout(() => contexto.close(), 2000);
}

function criarBrilhos(x, y, quantidade = 12, distanciaMinima = 30, variacao = 40) {
  for (let i = 0; i < quantidade; i++) {
    const brilho = document.createElement("span");
    const angulo = (Math.PI * 2 * i) / quantidade + Math.random() * 0.5;
    const distancia = distanciaMinima + Math.random() * variacao;

    brilho.className = "brilho";
    brilho.style.left = `${x}px`;
    brilho.style.top = `${y}px`;
    brilho.style.setProperty("--x", `${Math.cos(angulo) * distancia}px`);
    brilho.style.setProperty("--y", `${Math.sin(angulo) * distancia}px`);
    brilho.style.animationDelay = `${Math.random() * 0.1}s`;

    document.body.appendChild(brilho);
    brilho.addEventListener("animationend", () => brilho.remove());
  }
}

let contextoEfeitos = null;
let ultimoSomBrilho = 0;

function garantirContextoEfeitos() {
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return;
  if (!contextoEfeitos) contextoEfeitos = new AudioCtx();
  contextoEfeitos.resume().catch(() => {});
}

function tocarNotaBrilho(forcar = false) {
  if (!contextoEfeitos) return;
  const agora = Date.now();
  if (!forcar && agora - ultimoSomBrilho < 180) return;
  ultimoSomBrilho = agora;

  const notas = [1318.51, 1568.0, 1760.0, 2093.0, 2349.32];
  const frequencia = notas[Math.floor(Math.random() * notas.length)];
  const inicio = contextoEfeitos.currentTime;
  const oscilador = contextoEfeitos.createOscillator();
  const ganho = contextoEfeitos.createGain();

  oscilador.type = "sine";
  oscilador.frequency.setValueAtTime(frequencia, inicio);
  ganho.gain.setValueAtTime(0.0001, inicio);
  ganho.gain.exponentialRampToValueAtTime(0.07, inicio + 0.01);
  ganho.gain.exponentialRampToValueAtTime(0.0001, inicio + 0.5);

  oscilador.connect(ganho);
  ganho.connect(contextoEfeitos.destination);
  oscilador.start(inicio);
  oscilador.stop(inicio + 0.6);
}

function abrirModal(acao) {
  modalImagem.src = acao.imagem;
  modalImagem.alt = acao.alt;
  modal.classList.add("aberto");
  modal.setAttribute("aria-hidden", "false");
}

const telaConfirmar = document.getElementById("tela-confirmar");

function abrirTelaConfirmar() {
  telaConfirmar.hidden = false;
  principal.classList.add("com-formulario");
}

function fecharTelaConfirmar() {
  telaConfirmar.hidden = true;
  principal.classList.remove("com-formulario");
}

document.querySelectorAll(".js-voltar").forEach((botao) => {
  botao.addEventListener("click", fecharTelaConfirmar);
});

const modalMapa = document.getElementById("modal-mapa");
const mapaIframe = document.getElementById("mapa-iframe");
const mapaAbrir = document.getElementById("mapa-abrir");

function abrirModalMapa() {
  mapaIframe.src = `https://www.google.com/maps?q=${encodeURIComponent("Normandia Recepções e Eventos")}&output=embed`;
  mapaAbrir.href = linkMapa();
  modalMapa.classList.add("aberto");
  modalMapa.setAttribute("aria-hidden", "false");
}

function fecharModal() {
  document.querySelectorAll(".modal.aberto").forEach((janela) => {
    janela.classList.remove("aberto");
    janela.setAttribute("aria-hidden", "true");
  });
  mapaIframe.src = "";
}

document.querySelectorAll(".botao").forEach((botao) => {
  botao.addEventListener("click", () => {
    const acao = acoes[botao.dataset.acao];
    if (!acao) return;

    tocarMagica();

    if (acao.imagem) {
      abrirModal(acao);
    } else if (acao.tela) {
      abrirTelaConfirmar();
    } else if (acao.mapa) {
      abrirModalMapa();
    }
  });
});

let arrastando = false;
let ultimoPonto = { x: 0, y: 0 };

document.addEventListener("pointerdown", (evento) => {
  arrastando = true;
  ultimoPonto = { x: evento.clientX, y: evento.clientY };
  garantirContextoEfeitos();
  criarBrilhos(evento.clientX, evento.clientY);
  tocarNotaBrilho(true);
});

document.addEventListener("pointermove", (evento) => {
  if (!arrastando) return;
  const distancia = Math.hypot(evento.clientX - ultimoPonto.x, evento.clientY - ultimoPonto.y);
  if (distancia < 14) return;

  ultimoPonto = { x: evento.clientX, y: evento.clientY };
  criarBrilhos(evento.clientX, evento.clientY, 2, 8, 14);
  tocarNotaBrilho();
});

function finalizarArraste() {
  arrastando = false;
}

document.addEventListener("pointerup", finalizarArraste);
document.addEventListener("pointercancel", finalizarArraste);

const botoesPrincipais = document.querySelectorAll(".botao");

setInterval(() => {
  if (principal.hidden) return;

  botoesPrincipais.forEach((botao) => {
    if (Math.random() > 0.35) return;

    const retangulo = botao.getBoundingClientRect();
    const angulo = Math.random() * Math.PI * 2;
    const raio = retangulo.width / 2 + 4;
    const x = retangulo.left + retangulo.width / 2 + Math.cos(angulo) * raio;
    const y = retangulo.top + retangulo.height / 2 + Math.sin(angulo) * raio;

    criarBrilhos(x, y, 1, 6, 10);
  });
}, 700);

const abertura = document.getElementById("abertura");
const video = document.getElementById("video-abertura");
const principal = document.getElementById("principal");
video.volume = 0.3;
const controleMusica = document.getElementById("musica-controle");
const AudioCtxMusica = window.AudioContext || window.webkitAudioContext;
const contextoMusica = AudioCtxMusica ? new AudioCtxMusica() : null;
let bufferMusica = null;
let fonteMusica = null;
let desejaTocar = false;

const iconeNota = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 18V5l12-2v13" /><circle cx="6" cy="18" r="3" /><circle cx="18" cy="16" r="3" /></svg>`;
const iconeNotaPausada = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 18V5l12-2v13" /><circle cx="6" cy="18" r="3" /><circle cx="18" cy="16" r="3" /><path d="M3 3l18 18" /></svg>`;

function atualizarControleMusica() {
  controleMusica.innerHTML = desejaTocar ? iconeNota : iconeNotaPausada;
  controleMusica.setAttribute("aria-label", desejaTocar ? "Pausar música" : "Tocar música");
}

function criarFonteMusica() {
  if (fonteMusica || !bufferMusica) return;
  fonteMusica = contextoMusica.createBufferSource();
  fonteMusica.buffer = bufferMusica;
  fonteMusica.loop = true;
  const ganho = contextoMusica.createGain();
  ganho.gain.value = 0.1;
  fonteMusica.connect(ganho);
  ganho.connect(contextoMusica.destination);
  fonteMusica.start(0);
}

function tocarMusica() {
  desejaTocar = true;
  atualizarControleMusica();
  if (!contextoMusica) return;
  contextoMusica.resume().catch(() => {});
  criarFonteMusica();
}

function pausarMusica() {
  desejaTocar = false;
  atualizarControleMusica();
  if (contextoMusica) contextoMusica.suspend().catch(() => {});
}

if (contextoMusica) {
  fetch("assets/musica.mp3")
    .then((resposta) => resposta.arrayBuffer())
    .then((dados) => contextoMusica.decodeAudioData(dados))
    .then((buffer) => {
      bufferMusica = buffer;
      if (desejaTocar) criarFonteMusica();
    })
    .catch(() => {});
}

atualizarControleMusica();

controleMusica.addEventListener("click", (evento) => {
  evento.stopPropagation();
  if (desejaTocar) {
    pausarMusica();
  } else {
    tocarMusica();
  }
});

function mostrarPrincipal() {
  sessionStorage.setItem("conviteAberto", "1");
  principal.hidden = false;
  principal.classList.add("entrar");
  video.classList.add("saindo");
  video.pause();
  setTimeout(() => {
    video.hidden = true;
  }, 900);
}

abertura.addEventListener("click", () => {
  abertura.hidden = true;
  video.hidden = false;
  tocarMusica();
  video.play().catch(mostrarPrincipal);
});

video.addEventListener("ended", mostrarPrincipal);
video.addEventListener("error", mostrarPrincipal);

if (sessionStorage.getItem("conviteAberto")) {
  abertura.hidden = true;
  principal.hidden = false;
  tocarMusica();
}

document.querySelectorAll(".modal").forEach((janela) => {
  janela.addEventListener("click", (evento) => {
    if (evento.target === janela || evento.target.closest("[data-fechar]")) {
      fecharModal();
    }
  });
});

document.addEventListener("keydown", (evento) => {
  if (evento.key === "Escape") fecharModal();
});
