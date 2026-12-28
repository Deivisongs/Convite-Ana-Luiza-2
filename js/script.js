const acoes = {
  local: {
    url: "https://maps.google.com/?q=Normandia+Recepções+e+Eventos"
  },
  confirmar: {
    url: "confirmar.html"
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

function criarBrilhos(x, y) {
  const quantidade = 12;

  for (let i = 0; i < quantidade; i++) {
    const brilho = document.createElement("span");
    const angulo = (Math.PI * 2 * i) / quantidade + Math.random() * 0.5;
    const distancia = 30 + Math.random() * 40;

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

function abrirModal(acao) {
  modalImagem.src = acao.imagem;
  modalImagem.alt = acao.alt;
  modal.classList.add("aberto");
  modal.setAttribute("aria-hidden", "false");
}

function fecharModal() {
  modal.classList.remove("aberto");
  modal.setAttribute("aria-hidden", "true");
}

document.querySelectorAll(".botao").forEach((botao) => {
  botao.addEventListener("click", () => {
    const acao = acoes[botao.dataset.acao];
    if (!acao) return;

    tocarMagica();

    if (acao.imagem) {
      abrirModal(acao);
    } else if (acao.url) {
      setTimeout(() => {
        window.location.href = acao.url;
      }, 1000);
    }
  });
});

document.addEventListener("pointerdown", (evento) => {
  criarBrilhos(evento.clientX, evento.clientY);
});

const abertura = document.getElementById("abertura");
const video = document.getElementById("video-abertura");
const principal = document.getElementById("principal");
const musica = new Audio("assets/musica.mp3");
musica.loop = true;
musica.volume = 0.2;

const controleMusica = document.getElementById("musica-controle");

const iconeNota = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 18V5l12-2v13" /><circle cx="6" cy="18" r="3" /><circle cx="18" cy="16" r="3" /></svg>`;
const iconeNotaPausada = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 18V5l12-2v13" /><circle cx="6" cy="18" r="3" /><circle cx="18" cy="16" r="3" /><path d="M3 3l18 18" /></svg>`;

function atualizarControleMusica() {
  const tocando = !musica.paused;
  controleMusica.innerHTML = tocando ? iconeNota : iconeNotaPausada;
  controleMusica.setAttribute("aria-label", tocando ? "Pausar música" : "Tocar música");
}

musica.addEventListener("play", atualizarControleMusica);
musica.addEventListener("pause", atualizarControleMusica);
atualizarControleMusica();

controleMusica.addEventListener("click", (evento) => {
  evento.stopPropagation();
  if (musica.paused) {
    musica.play().catch(() => {});
  } else {
    musica.pause();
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
  musica.play().catch(() => {});
  video.play().catch(mostrarPrincipal);
});

video.addEventListener("ended", mostrarPrincipal);
video.addEventListener("error", mostrarPrincipal);

if (sessionStorage.getItem("conviteAberto")) {
  abertura.hidden = true;
  principal.hidden = false;
  musica.play().catch(() => {});
}

modal.addEventListener("click", (evento) => {
  if (evento.target === modal || evento.target.closest("[data-fechar]")) {
    fecharModal();
  }
});

document.addEventListener("keydown", (evento) => {
  if (evento.key === "Escape") fecharModal();
});
