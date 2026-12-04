// ============================================================
// MODO 2: BANCO DE PROBLEMAS CON IMAGEN + ENUNCIADO AMPLIADO
// Filtro por temas y tipo (Abierto / Cerrado / Mixto) + Aleatorio
// Muestra enunciado amplio + imagen oficial y pregunta 1 sola
// cuestión numérica para introducir el resultado
// ============================================================

window.Mode2Problems = {
  problems: [],
  filteredProblems: [],
  currentProblemIndex: 0,
  currentQuestionIndex: 0,
  questionResult: null,
  activeTypeFilter: 'todos', // 'todos' | 'abierto' | 'cerrado' | 'mixto'
  selectedTemas: new Set([1, 2, 3, 4, 5, 6]),

  async init() {
    try {
      const resp = await fetch('data/problems_bank.json?v=20261204f');
      this.problems = await resp.json();
    } catch (e) {
      console.error('Error cargando banco de problemas:', e);
      this.problems = [];
    }

    this.bindControls();
    this.applyFilters();
  },

  bindControls() {
    const typeButtons = document.querySelectorAll('.prob-type-btn');
    typeButtons.forEach((btn) => {
      btn.onclick = () => {
        typeButtons.forEach((b) => b.classList.remove('active-type-filter'));
        btn.classList.add('active-type-filter');
        this.activeTypeFilter = btn.dataset.type;
        this.applyFilters();
      };
    });

    const temaCbs = document.querySelectorAll('.prob-tema-checkbox');
    temaCbs.forEach((cb) => {
      cb.checked = true;
      cb.onchange = () => {
        const tema = parseInt(cb.dataset.tema);
        if (cb.checked) {
          this.selectedTemas.add(tema);
        } else {
          this.selectedTemas.delete(tema);
        }
        this.applyFilters();
      };
    });

    const randomBtn = document.getElementById('btn-random-problem');
    if (randomBtn) {
      randomBtn.onclick = () => this.selectRandomProblem();
    }
  },

  applyFilters() {
    this.filteredProblems = this.problems.filter((p) => {
      const matchesType =
        this.activeTypeFilter === 'todos' || p.tipo === this.activeTypeFilter;
      const matchesTema = p.temas.some((t) => this.selectedTemas.has(t));
      return matchesType && matchesTema;
    });

    this.currentProblemIndex = 0;
    this.currentQuestionIndex = 0;
    this.questionResult = null;
    this.renderProblemList();
    this.renderCurrentProblem();
  },

  selectRandomProblem() {
    const total = this.filteredProblems.length;
    if (total === 0) return;

    let randIdx = Math.floor(Math.random() * total);
    if (total > 1 && randIdx === this.currentProblemIndex) {
      randIdx = (randIdx + 1 + Math.floor(Math.random() * (total - 1))) % total;
    }

    this.currentProblemIndex = randIdx;
    const p = this.filteredProblems[randIdx];
    const qList = p.preguntasNumericas || [];
    this.currentQuestionIndex = qList.length > 0 ? Math.floor(Math.random() * qList.length) : 0;
    this.questionResult = null;

    this.renderProblemList();
    this.renderCurrentProblem();
  },

  selectProblem(idx) {
    this.currentProblemIndex = idx;
    this.currentQuestionIndex = 0;
    this.questionResult = null;
    this.renderProblemList();
    this.renderCurrentProblem();
  },

  pickAnotherQuestion() {
    const p = this.filteredProblems[this.currentProblemIndex];
    const qList = (p && p.preguntasNumericas) || [];
    if (qList.length <= 1) return;

    let nextIdx = (this.currentQuestionIndex + 1) % qList.length;
    if (qList.length > 2) {
      nextIdx = Math.floor(Math.random() * qList.length);
      if (nextIdx === this.currentQuestionIndex) {
        nextIdx = (nextIdx + 1) % qList.length;
      }
    }
    this.currentQuestionIndex = nextIdx;
    this.questionResult = null;
    this.renderCurrentProblem();
  },

  checkNumericAnswer(e) {
    e.preventDefault();
    const inputEl = document.getElementById('mode2-num-input');
    if (!inputEl) return;

    const raw = inputEl.value.trim().replace(',', '.');
    const userVal = parseFloat(raw);
    if (isNaN(userVal)) {
      inputEl.focus();
      return;
    }

    const p = this.filteredProblems[this.currentProblemIndex];
    const q = (p.preguntasNumericas || [])[this.currentQuestionIndex];
    if (!q) return;

    const sol = parseFloat(q.solucion);
    let diffPct = 0;
    if (Math.abs(sol) < 1e-9) {
      diffPct = Math.abs(userVal - sol);
    } else {
      diffPct = Math.abs(userVal - sol) / Math.abs(sol);
    }

    const isCorrect = diffPct <= 0.04;
    this.questionResult = { userVal, isCorrect, diffPct };
    if (window.TermoMascot) {
      window.TermoMascot.react(isCorrect);
    }
    this.renderCurrentProblem();
  },

  retryQuestion() {
    this.questionResult = null;
    this.renderCurrentProblem();
    const inputEl = document.getElementById('mode2-num-input');
    if (inputEl) inputEl.focus();
  },

  formatEnunciado(text) {
    if (!text) return '';
    return text
      .split(/\n+/)
      .filter((line) => line.trim().length > 0)
      .map((line) => `<p>${line.trim()}</p>`)
      .join('');
  },

  renderProblemList() {
    const listContainer = document.getElementById('problems-list-container');
    if (!listContainer) return;

    if (this.filteredProblems.length === 0) {
      listContainer.innerHTML = `
        <div class="sky-card rounded-2xl text-center py-8 text-slate-600 text-sm">
          No hay problemas con los filtros actuales.
        </div>
      `;
      return;
    }

    listContainer.innerHTML = this.filteredProblems
      .map((p, idx) => {
        const isActive = idx === this.currentProblemIndex;
        const typeBadge =
          p.tipo === 'cerrado'
            ? 'bg-amber-100 border-amber-300 text-amber-900'
            : p.tipo === 'abierto'
            ? 'bg-sky-100 border-sky-300 text-sky-900'
            : 'bg-indigo-100 border-indigo-300 text-indigo-900';

        return `
          <button 
            onclick="Mode2Problems.selectProblem(${idx})"
            class="w-full text-left p-3.5 rounded-xl border transition-all ${
              isActive
                ? 'bg-white border-sky-500 shadow-md ring-2 ring-sky-400/50'
                : 'bg-white/75 border-sky-200 hover:bg-white text-slate-700'
            }"
          >
            <div class="flex items-center justify-between gap-2 mb-1.5">
              <span class="text-xs uppercase tracking-wider font-bold px-2 py-0.5 rounded border ${typeBadge}">
                ${p.tipo}
              </span>
              <span class="text-xs text-slate-500 font-mono">Temas: ${p.temas.join(', ')}</span>
            </div>
            <h4 class="text-sm font-semibold text-sky-950 line-clamp-2 leading-snug">
              ${p.title}
            </h4>
          </button>
        `;
      })
      .join('');
  },

  renderCurrentProblem() {
    const viewContainer = document.getElementById('problem-detail-container');
    if (!viewContainer) return;

    if (this.filteredProblems.length === 0) {
      viewContainer.innerHTML = `
        <div class="sky-card rounded-2xl p-8 text-center text-slate-600">
          Selecciona o ajusta los filtros para visualizar los enunciados y figuras de los exámenes.
        </div>
      `;
      return;
    }

    const p = this.filteredProblems[this.currentProblemIndex];
    const qList = p.preguntasNumericas || [];
    const q = qList[this.currentQuestionIndex] || qList[0];

    const conceptosHtml = p.conceptosClave
      ? `
        <div class="mb-6 p-4 rounded-xl bg-sky-50/95 border border-sky-200">
          <h5 class="text-xs font-bold uppercase tracking-wider text-sky-800 mb-2">💡 Conceptos y Modelos Clave:</h5>
          <ul class="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs md:text-sm text-slate-700 katex-render">
            ${p.conceptosClave
              .map(
                (c) =>
                  `<li class="flex items-start gap-2"><span class="text-sky-600 font-bold">▪</span><span>${c}</span></li>`
              )
              .join('')}
          </ul>
        </div>
      `
      : '';

    let feedbackHtml = '';
    if (this.questionResult && q) {
      const { userVal, isCorrect, diffPct } = this.questionResult;
      feedbackHtml = isCorrect
        ? `
          <div class="mt-4 p-4 rounded-xl bg-emerald-50 border border-emerald-300 animate-fade-in space-y-2">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <span class="text-emerald-800 font-bold text-sm">✓ ¡Respuesta Correcta! (${userVal} ${q.unidad})</span>
              <span class="text-xs bg-emerald-600 text-white px-2.5 py-0.5 rounded font-mono font-bold">Desvío: ${(diffPct * 100).toFixed(2)}% (≤ 4%)</span>
            </div>
            <div class="text-xs md:text-sm text-slate-700 leading-relaxed katex-render">${q.explicacion}</div>
            <div class="text-xs font-mono font-bold text-emerald-900 pt-1">Solución oficial: ${q.solucion} ${q.unidad}</div>
          </div>
        `
        : `
          <div class="mt-4 p-4 rounded-xl bg-rose-50 border border-rose-300 animate-fade-in space-y-2">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <span class="text-rose-800 font-bold text-sm">✗ Tu valor: ${userVal} ${q.unidad} · Fuera de margen</span>
              <span class="text-xs bg-rose-600 text-white px-2.5 py-0.5 rounded font-mono font-bold">Error: ${(diffPct * 100).toFixed(1)}%</span>
            </div>
            <div class="text-xs md:text-sm text-slate-700 leading-relaxed katex-render">${q.explicacion}</div>
            <div class="flex flex-wrap items-center justify-between gap-2 pt-1">
              <span class="text-xs font-mono font-bold text-amber-900">Solución oficial: ${q.solucion} ${q.unidad}</span>
              <button type="button" onclick="Mode2Problems.retryQuestion()" class="px-3 py-1 rounded-lg bg-white hover:bg-sky-50 border border-sky-300 text-xs font-semibold text-sky-900 transition">
                Reintentar número
              </button>
            </div>
          </div>
        `;
    }

    const questionBlockHtml = q
      ? `
        <div class="p-5 md:p-6 rounded-2xl bg-sky-50/95 border-2 border-sky-300 space-y-4">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <span class="text-xs font-extrabold uppercase tracking-wider text-sky-800 flex items-center gap-1.5">
              <span>🎯</span> Pregunta Única del Problema (${this.currentQuestionIndex + 1} de ${qList.length})
            </span>
            ${
              qList.length > 1
                ? `<button type="button" onclick="Mode2Problems.pickAnotherQuestion()" class="px-3 py-1 rounded-lg bg-white hover:bg-sky-100 border border-sky-300 text-sky-900 text-xs font-semibold transition shadow-sm">
                    🎲 Otra pregunta de este enunciado
                  </button>`
                : ''
            }
          </div>

          <p class="text-sm md:text-base font-bold text-sky-950 leading-relaxed katex-render">${q.pregunta}</p>

          <form onsubmit="Mode2Problems.checkNumericAnswer(event)" class="flex flex-wrap items-center gap-3">
            <div class="relative flex-1 min-w-[220px]">
              <input
                id="mode2-num-input"
                type="text"
                inputmode="decimal"
                placeholder="Introduce el número (ej. 135.96)"
                value="${this.questionResult ? this.questionResult.userVal : ''}"
                required
                class="w-full bg-white border border-sky-300 focus:border-sky-500 rounded-xl pl-4 pr-20 py-2.5 text-slate-900 placeholder-slate-400 font-mono text-sm focus:outline-none focus:ring-1 focus:ring-sky-500"
              />
              <span class="absolute right-3.5 top-2.5 text-xs text-sky-800 font-bold font-mono">${q.unidad}</span>
            </div>
            <button
              type="submit"
              class="px-5 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-sm font-bold transition shadow-md shadow-sky-500/20"
            >
              Comprobar (±4%)
            </button>
          </form>

          ${feedbackHtml}
        </div>
      `
      : '';

    viewContainer.innerHTML = `
      <div class="sky-card rounded-2xl p-6 md:p-8">
        <div class="flex flex-wrap items-center justify-between gap-3 mb-4 pb-4 border-b border-sky-200">
          <div>
            <span class="px-2.5 py-1 text-xs font-bold rounded uppercase tracking-wider border ${
              p.tipo === 'cerrado'
                ? 'bg-amber-100 text-amber-900 border-amber-300'
                : p.tipo === 'abierto'
                ? 'bg-sky-100 text-sky-900 border-sky-300'
                : 'bg-indigo-100 text-indigo-900 border-indigo-300'
            }">
              Sistema ${p.tipo}
            </span>
            <span class="ml-2 text-xs text-slate-600 font-mono">Temas: ${p.temas.join(', ')}</span>
          </div>
          ${
            p.figureImage
              ? `<a href="${p.figureImage}" target="_blank" class="text-xs text-sky-700 hover:text-sky-900 font-semibold underline flex items-center gap-1">
                  🔍 Abrir figura a pantalla completa
                </a>`
              : ''
          }
        </div>

        <h2 class="text-lg md:text-xl font-extrabold text-sky-950 mb-4">${p.title}</h2>

        <!-- TEXTO AMPLIO DEL ENUNCIADO -->
        <div class="mb-6 p-5 md:p-6 rounded-2xl bg-white border-2 border-sky-200 text-sm md:text-base text-slate-800 leading-relaxed space-y-2.5 shadow-sm katex-render">
          <h5 class="text-xs font-extrabold uppercase tracking-wider text-sky-800 flex items-center gap-1.5">
            <span>📄</span> Enunciado Completo del Problema
          </h5>
          ${this.formatEnunciado(p.enunciado)}
        </div>

        ${
          p.figureImage
            ? `
        <!-- FIGURA AMPLIADA DEL EXAMEN (SOLO SI EXISTE DIBUJO) -->
        <div class="mb-6 rounded-2xl overflow-hidden border-2 border-sky-200 bg-sky-50/80 p-3 shadow-sm">
          <div class="text-xs font-bold text-sky-800 px-2 pb-2 flex items-center justify-between">
            <span>📐 Figura / Esquema del Enunciado</span>
            <span class="text-slate-500 font-normal">Haz clic en la figura para abrir a pantalla completa</span>
          </div>
          <a href="${p.figureImage}" target="_blank" title="Clic para ampliar figura">
            <img 
              src="${p.figureImage}" 
              alt="${p.title}" 
              class="w-full min-h-[260px] max-h-[680px] object-contain rounded-xl hover:opacity-95 transition bg-white border border-sky-100 p-3"
              loading="lazy"
            />
          </a>
        </div>
        `
            : ''
        }

        ${conceptosHtml}

        <!-- UNA SOLA PREGUNTA NUMÉRICA -->
        ${questionBlockHtml}
      </div>
    `;

    if (window.renderMathInElement) {
      window.renderMathInElement(viewContainer, {
        delimiters: [
          { left: '$$', right: '$$', display: true },
          { left: '$', right: '$', display: false }
        ],
        throwOnError: false
      });
    }
  }
};
