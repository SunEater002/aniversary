/**
 * Configura aquí tu video (solo MP4).
 */
const CONFIG = {
  video: {
    type: 'mp4',           // Este build soporta únicamente 'mp4'
    url: 'assets/0917 (1) (1).mp4' // Ruta confirmada a tu video
  },
  autoplay: true,
  startMuted: false,       // Si falla autoplay con sonido, se intentará silenciado
  showAfterOpenMs: 1100    // Espera a que se levante la solapa antes de mostrar el video
};

const qs = (s, el = document) => el.querySelector(s);

const envelopeBtn = qs('#envelopeBtn');
const overlay = qs('#videoOverlay');
const overlayContent = qs('.overlay__content');
const closeOverlayBtn = qs('#closeOverlay');
const videoPlayer = qs('#videoPlayer');
const bigPlay = qs('#bigPlay');
const autoplayNote = qs('#autoplayNote');

let openTimer = null;

function openEnvelope() {
  envelopeBtn.classList.add('open');
  // Programa la apertura del overlay tras la animación de la solapa
  clearOpenTimer();
  openTimer = setTimeout(() => {
    showOverlayAndPlay();
    openTimer = null;
  }, CONFIG.showAfterOpenMs);
}

function closeEnvelope() {
  envelopeBtn.classList.remove('open');
  clearOpenTimer();
}

function clearOpenTimer() {
  if (openTimer) {
    clearTimeout(openTimer);
    openTimer = null;
  }
}

function showOverlayAndPlay() {
  overlay.classList.remove('hidden');
  overlay.setAttribute('aria-hidden', 'false');
  playVideo();
}

function hideOverlay() {
  overlay.classList.add('hidden');
  overlay.setAttribute('aria-hidden', 'true');
  stopVideo();
}

function stopVideo() {
  try {
    videoPlayer.pause();
    videoPlayer.currentTime = 0;
    videoPlayer.removeAttribute('src');
    videoPlayer.load();
  } catch (e) {
    console.warn('No se pudo detener el video:', e);
  }
  bigPlay.classList.add('hidden');
  autoplayNote.classList.add('hidden');
}

async function tryPlayMP4({ mutedFirst = false } = {}) {
  if (CONFIG.video.type !== 'mp4') {
    console.warn('Este build soporta solo MP4; ajusta CONFIG.video.type = "mp4".');
  }

  videoPlayer.src = CONFIG.video.url;
  videoPlayer.muted = mutedFirst || CONFIG.startMuted;

  if (CONFIG.autoplay) {
    try {
      await videoPlayer.play();
      if (mutedFirst) {
        autoplayNote.classList.remove('hidden');
      }
    } catch {
      // Si falla, intenta silenciado
      if (!videoPlayer.muted) {
        videoPlayer.muted = true;
        try {
          await videoPlayer.play();
          autoplayNote.classList.remove('hidden');
        } catch {
          // Último recurso: mostrar botón grande
          bigPlay.classList.remove('hidden');
        }
      } else {
        bigPlay.classList.remove('hidden');
      }
    }
  }
}

function playVideo() {
  autoplayNote.classList.add('hidden');
  bigPlay.classList.add('hidden');
  videoPlayer.style.display = 'block';
  tryPlayMP4();
}

// Si falla el autoplay, permitir botón grande
bigPlay.addEventListener('click', async () => {
  bigPlay.classList.add('hidden');
  try {
    videoPlayer.muted = false;
    await videoPlayer.play();
  } catch {
    try {
      videoPlayer.muted = true;
      await videoPlayer.play();
      autoplayNote.classList.remove('hidden');
    } catch {
      // El usuario puede reproducir desde los controles nativos
    }
  }
});

// Eventos
envelopeBtn.addEventListener('click', (e) => {
  e.stopPropagation(); // evita que el clic burbujee al documento y lo cierre inmediatamente
  openEnvelope();
});

// Cerrar overlay con su botón
closeOverlayBtn.addEventListener('click', () => {
  hideOverlay();
  closeEnvelope(); // opcional: cerrar también el sobre
});

// Cerrar overlay al hacer clic en el fondo oscuro (fuera del contenido)
overlay.addEventListener('click', (e) => {
  if (e.target === e.currentTarget) {
    hideOverlay();
    closeEnvelope();
  }
});

// Cerrar el sobre y el overlay si se hace clic fuera del sobre y fuera del contenido del overlay
document.addEventListener('click', (e) => {
  const clickEnSobre = envelopeBtn.contains(e.target);
  const clickEnOverlayContenido = overlayContent && overlayContent.contains(e.target);

  if (!clickEnSobre && !clickEnOverlayContenido) {
    // Cierra la solapa y cancela apertura del video si estaba programada
    closeEnvelope();

    // Si el overlay está abierto, ciérralo
    const overlayVisible = !overlay.classList.contains('hidden');
    if (overlayVisible) {
      hideOverlay();
    }
  }
});

// Acceso por teclado: Enter/Espacio abre
envelopeBtn.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault();
    openEnvelope();
  }
});