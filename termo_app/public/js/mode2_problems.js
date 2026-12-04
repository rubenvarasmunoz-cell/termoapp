// ============================================================
// MODO 2: BANCO DE PROBLEMAS CON IMAGEN DEL ENUNCIADO
// Filtro por temas y tipo (Abierto / Cerrado / Mixto)
// Enseña siempre la imagen del enunciado y permite resolver preguntas
// ============================================================

window.Mode2Problems = {
  problems: [],
  filteredProblems: [],
  currentProblemIndex: 0,
  activeTypeFilter: 'todos', // 'todos' | 'abierto' | 'cerrado' | 'mixto'
  selectedTemas: new Set([1, 2, 3, 4, 5, 6]),

  async init() {
    try {
      const resp = await fetch('data/problems_bank.json?v=20261204c');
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
  },

  applyFilters() {
    this.filteredProblems = this.problems.filter((p) => {
      const matchesType =
        this.activeTypeFilter === 'todos' || p.tipo === this.activeTypeFilter;
      const matchesTema = p.temas.some((t) => this.selectedTemas.has(t));
      return matchesType && matchesTema;
    });

    this.currentProblemIndex = 0;
    this.renderProblemList();
    this.renderCurrentProblem();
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

  selectProblem(idx) {
    this.currentProblemIndex = idx;
    this.renderProblemList();
    this.renderCurrentProblem();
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

    const guidedQuestionsHtml = (p.guidedQuestions || [])
      .map(
        (gq, qIdx) => `
        <div class="p-4 rounded-xl bg-sky-50/90 border border-sky-200">
          <div class="flex items-start justify-between gap-3 mb-2">
            <h5 class="text-sm font-bold text-sky-950 katex-render">${gq.question}</h5>
            <button 
              onclick="document.getElementById('sol-gq-${qIdx}').classList.toggle('hidden')"
              class="px-3 py-1 bg-sky-600 hover:bg-sky-700 text-white text-xs font-semibold rounded-lg transition shrink-0 shadow-sm"
            >
              Ver Solución
            </button>
          </div>
          <div id="sol-gq-${qIdx}" class="hidden mt-3 pt-3 border-t border-sky-200 animate-fade-in text-xs md:text-sm katex-render">
            <p class="font-bold text-emerald-800 mb-1">Resultado: ${gq.answer}</p>
            <p class="text-slate-700 leading-relaxed">${gq.explanation}</p>
          </div>
        </div>
      `
      )
      .join('');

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
          <a href="${p.image}" target="_blank" class="text-xs text-sky-700 hover:text-sky-900 font-semibold underline flex items-center gap-1">
            🔍 Abrir enunciado original a pantalla completa
          </a>
        </div>

        <h2 class="text-lg md:text-xl font-extrabold text-sky-950 mb-4">${p.title}</h2>

        <!-- IMAGEN DEL ENUNCIADO / FIGURA -->
        <div class="mb-6 rounded-2xl overflow-hidden border border-sky-200 bg-sky-50/80 p-2 shadow-inner">
          <div class="text-xs font-semibold text-sky-800 px-3 py-1 flex items-center justify-between">
            <span>📷 Enunciado y Diagrama Oficial del Examen</span>
            <span class="text-slate-500">Haz clic en la imagen para ampliar</span>
          </div>
          <a href="${p.image}" target="_blank" title="Clic para ampliar imagen">
            <img 
              src="${p.image}" 
              alt="${p.title}" 
              class="w-full max-h-[520px] object-contain rounded-xl hover:opacity-95 transition bg-white border border-sky-100"
              loading="lazy"
            />
          </a>
        </div>

        <!-- TEXTO DEL ENUNCIADO -->
        <div class="mb-6 p-4 rounded-xl bg-sky-50/95 border border-sky-200 text-sm text-slate-700 leading-relaxed katex-render">
          <h5 class="text-xs font-bold uppercase tracking-wider text-sky-800 mb-1">Enunciado Completo:</h5>
          <p>${p.enunciado}</p>
        </div>

        ${conceptosHtml}

        <!-- PREGUNTAS DEL EXAMEN -->
        <div class="space-y-3">
          <h4 class="text-sm font-extrabold uppercase tracking-wider text-sky-800">
            Preguntas y Verificación del Problema:
          </h4>
          ${guidedQuestionsHtml}
        </div>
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
