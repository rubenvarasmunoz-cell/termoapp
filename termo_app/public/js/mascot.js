// ============================================================
// MASCOTA FLOTANTE INTERACTIVA + CONSULTORA IA
// Avatar en esquina inferior derecha:
// - Al pinchar abre ventanita flotante de IA consultora
// - Al acertar felicita con chiste/frase termodinámica
// - Al fallar suelta pulla/chiste termodinámico
// ============================================================

window.TermoMascot = {
  isOpen: false,
  bubbleTimer: null,
  consecutiveErrors: 0,
  pendingImageBase64: null,
  pendingImageMime: null,

  winQuotes: [
    '¡Clavado! Ni un ciclo de Carnot ideal tiene tanta eficiencia como tú.',
    '¡Brutal! Acabas de conservar la energía mejor que el Primer Principio.',
    '¡Ole! Hasta Clausius y Kelvin-Planck te darían el aprobado hoy.',
    '¡Perfecto! Tienes menos irreversibilidades que una expansión cuasiestática.',
    '¡Magistral! Tu rendimiento supera al de una turbina isentrópica.',
    '¡Aprobado con matrícula! El Segundo Principio está orgulloso de tu baja entropía.',
    '¡En el blanco! Ni la ecuación de Redlich-Kwong se te resiste.',
    '¡Nivel ETSIAE! Más fino que el factor de compresibilidad $Z = 1$.',
    '¡Exacto! Ni un émbolo sin rozamiento va tan suave como tus cálculos.',
    '¡Crack! Hoy generas menos entropía que un cambio de fase reversible.',
    '¡Impecable! La Primera Ley te da un 10 y la Segunda te invita a un café.',
    '¡Soberbio! Hasta la tobera de Mach te aplaude la expansión.',
    '¿Sabes qué le dijo un gas ideal a otro? "Contigo no hay atracción ni repulsión, pero nos entendemos por $pv = RT$". ¡Acertaste!',
    '¡Máquina! Ni un compresor con $\\eta_C = 1$ trabaja tan limpio como tú.',
    '¡De libro! Si fueras un proceso, serías completamente reversible y sin rozamiento.',
    '¡Brillante! Has clavado la entalpía mejor que una tabla de vapor saturado.',
    '¡Espectacular! Hasta Joule dejaría de girar las paletas para aplaudirte.',
    '¡Top! Tienes el punto crítico más dominado que el diagrama $T$-$s$ del agua.',
    '¡Fenomenal! Eso ha sido más preciso que un manómetro en el punto triple.',
    '¡Chapeau! Hoy ni la ecuación de Clapeyron te hace sudar.'
  ],

  roastQuotes: [
    '¡Ay, alma de gas real fuera de tabla! Ese cálculo tiene más entropía generada que un choque.',
    '¿En serio? Con ese número acabas de violar el Primer y el Segundo Principio a la vez.',
    '¡Vaya patinazo térmico! Hasta Carnot se daría la vuelta en su ciclo.',
    '¡Madre mía! Ese resultado es más irreversible que un émbolo gripado sin aceite.',
    '¡Quieto ahí, inventor del móvil perpetuo de segunda especie! Repasa esas cuentas.',
    '¡Error! Tu rendimiento hoy está por debajo de una máquina térmica con $T_H = T_C$.',
    '¡Ojo! Has confundido el trabajo con el calor y te ha salido un adiabático de risa.',
    '¡Desastre termodinámico! Ni con diez topes paramos esa catástrofe numérica.',
    '¡Uf! Ese desvío supera hasta la tolerancia de un manómetro roto.',
    '¡Repasa, melón isentrópico! Has metido un número con más fugas que una pared diatérmana.',
    '¿Eso es una respuesta o un proceso irreversible de choque contra el tope?',
    '¡Cuidado! Si entregas eso en ETSIAE te mandan a medir el punto triple con un mechero.',
    '¿Sabes la diferencia entre ese resultado y un gas perfecto? Que el gas al menos cumple $pv = RT$.',
    '¡Vaya cuadro! Tienes más calor disipado por fricción que un freno de avión aterrizando.',
    '¡No das una! Ni aproximando $\\gamma = 1$ te cuadra ese disparate.',
    '¡Despierta! Has puesto las unidades más perdidas que un título de vapor en el punto crítico.',
    '¡Ay dolor! Si Kelvin y Planck vieran esa cuenta se ponían a llorar.',
    '¡Casi... pero no! Eso está tan lejos del 4% como Plutón del punto de ebullición del agua.',
    '¿Te has dejado el $c_p$ en casa o has integrado con los ojos cerrados?',
    '¡Venga ya! Con esa eficiencia no mueves ni un molinillo de papel.'
  ],

  init() {
    if (document.getElementById('termo-mascot-root')) return;

    const root = document.createElement('div');
    root.id = 'termo-mascot-root';
    root.className = 'fixed bottom-4 right-4 z-50 flex flex-col items-end gap-2.5 pointer-events-none select-none';

    root.innerHTML = `
      <!-- VENTANA FLOTANTE DE IA CONSULTORA -->
      <div
        id="mascot-chat-window"
        class="hidden pointer-events-auto w-[340px] sm:w-[390px] h-[450px] max-w-[calc(100vw-2rem)] max-h-[calc(100vh-8.5rem)] rounded-2xl bg-white/95 backdrop-blur-xl border-2 border-sky-300 shadow-2xl flex flex-col overflow-hidden animate-fade-in"
      >
        <div class="bg-gradient-to-r from-sky-600 to-blue-600 text-white px-4 py-3 flex items-center justify-between gap-2 shrink-0">
          <div class="flex items-center gap-2.5">
            <img src="assets/images/mascot_avatar.jpg?v=20261204f" alt="Mascota IA" class="w-9 h-9 rounded-full object-cover object-top border-2 border-white shadow-sm bg-white" />
            <div>
              <div class="text-xs font-extrabold leading-tight">Consultor IA TermoETSIAE</div>
              <div class="text-[10px] text-sky-100">Apuntes, fórmulas y capturas al instante</div>
            </div>
          </div>
          <button
            id="mascot-close-btn"
            type="button"
            class="w-7 h-7 rounded-lg bg-white/20 hover:bg-white/30 text-white text-xs font-bold flex items-center justify-center transition"
            title="Cerrar ventana"
          >
            ✕
          </button>
        </div>

        <div id="mascot-chat-messages" class="flex-1 overflow-y-auto p-3.5 space-y-2.5 bg-sky-50/60 select-text">
          <div class="flex gap-2 items-start">
            <img src="assets/images/mascot_avatar.jpg?v=20261204f" alt="Mascota" class="w-7 h-7 rounded-full object-cover object-top border border-sky-300 shrink-0 mt-0.5 bg-white" />
            <div class="bg-white border border-sky-200 rounded-2xl rounded-tl-none px-3 py-2 text-xs text-slate-700 leading-relaxed shadow-sm">
              ¡Hola! Soy tu mascota consultora de <strong>Termodinámica</strong>. Pregúntame cualquier fórmula, apartado o pega una captura con <code class="bg-sky-100 px-1 rounded text-sky-800">Ctrl+V</code>.
            </div>
          </div>
        </div>

        <div id="mascot-img-preview-wrap" class="hidden px-3 py-2 bg-sky-50 border-t border-sky-200 flex items-center justify-between gap-2 shrink-0">
          <div class="flex items-center gap-2">
            <img id="mascot-img-preview" src="" alt="Captura" class="h-10 w-auto rounded border border-sky-300" />
            <span class="text-[11px] text-sky-800 font-medium">Captura adjunta</span>
          </div>
          <button id="mascot-remove-img-btn" type="button" class="px-2 py-0.5 rounded bg-rose-100 hover:bg-rose-200 text-rose-800 text-[11px] font-semibold">
            Quitar
          </button>
        </div>

        <form id="mascot-chat-form" class="p-2.5 bg-white border-t border-sky-200 flex items-end gap-2 shrink-0">
          <label class="cursor-pointer p-2 rounded-xl bg-sky-100 hover:bg-sky-200 border border-sky-300 text-sky-700 text-xs transition shrink-0" title="Subir captura">
            📎
            <input id="mascot-file-input" type="file" accept="image/*" class="hidden" />
          </label>
          <textarea
            id="mascot-chat-input"
            rows="1"
            placeholder="Pregunta rápida o Ctrl+V..."
            class="flex-1 bg-sky-50/70 border border-sky-300 focus:border-sky-500 rounded-xl px-3 py-2 text-xs text-slate-800 placeholder-slate-400 resize-none focus:outline-none max-h-24"
          ></textarea>
          <button
            id="mascot-send-btn"
            type="submit"
            class="px-3.5 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold transition shadow-sm shrink-0"
          >
            Enviar
          </button>
        </form>
      </div>

      <!-- BOCADILLO DE REACCIÓN (CHISTE / PULLA TERMODINÁMICA) -->
      <div
        id="mascot-speech-bubble"
        class="hidden pointer-events-auto relative max-w-[290px] rounded-2xl px-4 py-3 text-xs md:text-sm font-semibold shadow-xl border-2 animate-fade-in select-text"
      >
        <button
          id="mascot-bubble-close"
          type="button"
          class="absolute top-1.5 right-2 text-[11px] opacity-60 hover:opacity-100 font-bold"
          title="Ocultar"
        >
          ✕
        </button>
        <div id="mascot-bubble-text" class="pr-4 leading-snug katex-render"></div>
      </div>

      <!-- AVATAR FLOTANTE DE LA MASCOTA -->
      <button
        id="mascot-avatar-btn"
        type="button"
        title="Pincha para abrir el Consultor IA"
        class="pointer-events-auto group relative flex items-center justify-center rounded-full p-1.5 bg-gradient-to-br from-sky-400 to-blue-600 shadow-xl hover:shadow-2xl hover:scale-105 active:scale-95 transition-all duration-200"
      >
        <img
          src="assets/images/mascot_avatar.jpg?v=20261204g"
          alt="Mascota TermoETSIAE"
          class="w-20 h-20 md:w-24 md:h-24 rounded-full object-cover object-top border-2 border-white bg-white"
        />
        <span class="absolute -bottom-1 -left-1 px-2.5 py-0.5 rounded-full bg-white text-sky-800 border border-sky-300 text-[11px] font-extrabold shadow-md group-hover:bg-sky-600 group-hover:text-white transition">
          💬 IA
        </span>
      </button>
    `;

    document.body.appendChild(root);
    this.bindEvents();
  },

  bindEvents() {
    const avatarBtn = document.getElementById('mascot-avatar-btn');
    const closeBtn = document.getElementById('mascot-close-btn');
    const bubbleClose = document.getElementById('mascot-bubble-close');
    const form = document.getElementById('mascot-chat-form');
    const input = document.getElementById('mascot-chat-input');
    const fileInput = document.getElementById('mascot-file-input');
    const removeImgBtn = document.getElementById('mascot-remove-img-btn');

    if (avatarBtn) {
      avatarBtn.onclick = () => this.toggleChat();
    }
    if (closeBtn) {
      closeBtn.onclick = () => this.toggleChat(false);
    }
    if (bubbleClose) {
      bubbleClose.onclick = () => this.hideBubble();
    }
    if (form) {
      form.onsubmit = (e) => {
        e.preventDefault();
        this.sendQuickQuery();
      };
    }
    if (input) {
      input.onkeydown = (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
          e.preventDefault();
          this.sendQuickQuery();
        }
      };
      input.onpaste = (e) => {
        const items = e.clipboardData?.items;
        if (!items) return;
        for (const item of items) {
          if (item.type.startsWith('image/')) {
            e.preventDefault();
            const file = item.getAsFile();
            if (file) this.loadImageFile(file);
            break;
          }
        }
      };
    }
    if (fileInput) {
      fileInput.onchange = (e) => {
        const file = e.target.files?.[0];
        if (file) this.loadImageFile(file);
      };
    }
    if (removeImgBtn) {
      removeImgBtn.onclick = () => this.clearImage();
    }
  },

  toggleChat(forceState) {
    const win = document.getElementById('mascot-chat-window');
    if (!win) return;
    this.isOpen = typeof forceState === 'boolean' ? forceState : !this.isOpen;
    if (this.isOpen) {
      win.classList.remove('hidden');
      this.hideBubble();
      const input = document.getElementById('mascot-chat-input');
      if (input) setTimeout(() => input.focus(), 50);
    } else {
      win.classList.add('hidden');
    }
  },

  loadImageFile(file) {
    const reader = new FileReader();
    reader.onload = (ev) => {
      const dataUrl = ev.target.result;
      const parts = dataUrl.split(',');
      this.pendingImageMime = parts[0].match(/:(.*?);/)?.[1] || 'image/png';
      this.pendingImageBase64 = parts[1];
      const preview = document.getElementById('mascot-img-preview');
      const wrap = document.getElementById('mascot-img-preview-wrap');
      if (preview) preview.src = dataUrl;
      if (wrap) wrap.classList.remove('hidden');
    };
    reader.readAsDataURL(file);
  },

  clearImage() {
    this.pendingImageBase64 = null;
    this.pendingImageMime = null;
    const wrap = document.getElementById('mascot-img-preview-wrap');
    const fileInput = document.getElementById('mascot-file-input');
    if (wrap) wrap.classList.add('hidden');
    if (fileInput) fileInput.value = '';
  },

  react(isCorrect) {
    const bubble = document.getElementById('mascot-speech-bubble');
    const textEl = document.getElementById('mascot-bubble-text');
    if (!bubble || !textEl) return;

    let quote = '';
    if (isCorrect) {
      this.consecutiveErrors = 0;
      quote = this.winQuotes[Math.floor(Math.random() * this.winQuotes.length)];
    } else {
      this.consecutiveErrors += 1;
      if (this.consecutiveErrors >= 3) {
        quote = 'te voy a arrancar el prepucio';
      } else {
        quote = this.roastQuotes[Math.floor(Math.random() * this.roastQuotes.length)];
      }
    }

    bubble.className = isCorrect
      ? 'pointer-events-auto relative max-w-[300px] rounded-2xl px-4 py-3 text-xs md:text-sm font-semibold shadow-xl border-2 bg-emerald-50 border-emerald-400 text-emerald-950 animate-fade-in select-text'
      : 'pointer-events-auto relative max-w-[300px] rounded-2xl px-4 py-3 text-xs md:text-sm font-semibold shadow-xl border-2 bg-rose-50 border-rose-400 text-rose-950 animate-fade-in select-text';

    const prefix = isCorrect ? '😄 ' : (this.consecutiveErrors >= 3 ? '🤬 ' : '🤨 ');
    textEl.innerHTML = `${prefix}${quote}`;
    bubble.classList.remove('hidden');

    if (window.renderMathInElement) {
      window.renderMathInElement(textEl, {
        delimiters: [
          { left: '$$', right: '$$', display: true },
          { left: '$', right: '$', display: false }
        ],
        throwOnError: false
      });
    }

    if (this.bubbleTimer) clearTimeout(this.bubbleTimer);
    this.bubbleTimer = setTimeout(() => {
      this.hideBubble();
    }, 8000);
  },

  hideBubble() {
    const bubble = document.getElementById('mascot-speech-bubble');
    if (bubble) bubble.classList.add('hidden');
    if (this.bubbleTimer) {
      clearTimeout(this.bubbleTimer);
      this.bubbleTimer = null;
    }
  },

  async sendQuickQuery() {
    const input = document.getElementById('mascot-chat-input');
    const userText = input ? input.value.trim() : '';
    const hasImg = !!this.pendingImageBase64;

    if (!userText && !hasImg) return;

    const imgPreview = hasImg ? document.getElementById('mascot-img-preview')?.src : null;
    const imgB64 = this.pendingImageBase64;
    const imgMime = this.pendingImageMime;

    this.appendMessage('user', userText || '📷 Analiza esta captura.', imgPreview);
    if (input) input.value = '';
    this.clearImage();

    const loadingId = 'mascot-loading-' + Date.now();
    this.appendLoading(loadingId);

    let reply = 'No se pudo consultar el tutor IA en este momento.';
    if (window.AITutor && typeof window.AITutor.askQuery === 'function') {
      reply = await window.AITutor.askQuery(userText, imgB64, imgMime);
    }

    this.removeLoading(loadingId);
    this.appendMessage('bot', reply);
  },

  appendMessage(role, text, imgSrc) {
    const box = document.getElementById('mascot-chat-messages');
    if (!box) return;

    const isUser = role === 'user';
    const wrapper = document.createElement('div');
    wrapper.className = `flex gap-2 items-start ${isUser ? 'flex-row-reverse' : ''}`;

    const formatted =
      window.AITutor && typeof window.AITutor.formatMarkdownAndLatex === 'function'
        ? window.AITutor.formatMarkdownAndLatex(text)
        : text;

    wrapper.innerHTML = `
      ${
        isUser
          ? `<div class="w-7 h-7 rounded-full bg-sky-600 text-white text-[10px] font-bold flex items-center justify-center shrink-0 mt-0.5">Tú</div>`
          : `<img src="assets/images/mascot_avatar.jpg?v=20261204f" alt="Mascota" class="w-7 h-7 rounded-full object-cover object-top border border-sky-300 shrink-0 mt-0.5 bg-white" />`
      }
      <div class="max-w-[82%] rounded-2xl px-3 py-2 text-xs leading-relaxed shadow-sm ${
        isUser
          ? 'bg-sky-600 text-white rounded-tr-none'
          : 'bg-white border border-sky-200 text-slate-800 rounded-tl-none'
      }">
        ${imgSrc ? `<img src="${imgSrc}" class="max-h-32 rounded-lg mb-1.5 border border-sky-200" />` : ''}
        <div class="katex-render space-y-1">${formatted}</div>
      </div>
    `;

    box.appendChild(wrapper);
    box.scrollTop = box.scrollHeight;

    if (window.renderMathInElement) {
      window.renderMathInElement(wrapper, {
        delimiters: [
          { left: '$$', right: '$$', display: true },
          { left: '$', right: '$', display: false }
        ],
        throwOnError: false
      });
    }
  },

  appendLoading(id) {
    const box = document.getElementById('mascot-chat-messages');
    if (!box) return;
    const div = document.createElement('div');
    div.id = id;
    div.className = 'flex gap-2 items-center';
    div.innerHTML = `
      <img src="assets/images/mascot_avatar.jpg?v=20261204f" alt="Mascota" class="w-7 h-7 rounded-full object-cover object-top border border-sky-300 bg-white" />
      <div class="bg-white border border-sky-200 rounded-2xl px-3 py-2 text-xs text-sky-700 animate-pulse">
        Pensando...
      </div>
    `;
    box.appendChild(div);
    box.scrollTop = box.scrollHeight;
  },

  removeLoading(id) {
    const el = document.getElementById(id);
    if (el) el.remove();
  }
};
