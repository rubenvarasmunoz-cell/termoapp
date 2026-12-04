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
      const resp = await fetch('data/problems_bank.json');
      this.problems = await resp.json();
    } catch (e) {
      console.error('Error cargando banco de problemas:', e);
      this.problems = [];
    }

    this.bindControls();
    this.applyFilters();
  },

  bindControls() {
    // Tipo de sistema: Abierto / Cerrado / Mixto / Todos
    const typeButtons = document.querySelectorAll('.prob-type-btn');
    typeButtons.forEach((btn) => {
      btn.onclick = () => {
        typeButtons.forEach((b) => b.classList.remove('active-type-filter'));
        btn.classList.add('active-type-filter');
        this.activeTypeFilter = btn.dataset.type;
        this.applyFilters();
      };
    });

    // Checkboxes de temas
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
        <div class="text-center py-8 text-slate-500 text-sm">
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
            ? 'bg-amber-950/70 border-amber-600/40 text-amber-300'
            : p.tipo === 'abierto'
            ? 'bg-cyan-950/70 border-cyan-600/40 text-cyan-300'
            : 'bg-purple-950/70 border-purple-600/40 text-purple-300';

        return `
          <button 
            onclick="Mode2Problems.selectProblem(${idx})"
            class="w-full text-left p-3.5 rounded-xl border transition-all ${
              isActive
                ? 'bg-slate-800 border-cyan-500/80 shadow-md ring-1 ring-cyan-500/50'
                : 'bg-slate-900/60 border-slate-800 hover:bg-slate-800/60 text-slate-300'
            }"
          >
            <div class="flex items-center justify-between gap-2 mb-1.5">
              <span class="text-xs uppercase tracking-wider font-semibold px-2 py-0.5 rounded border ${typeBadge}">
                ${p.tipo}
              </span>
              <span class="text-xs text-slate-500 font-mono">Temas: ${p.temas.join(', ')}</span>
            </div>
            <h4 class="text-sm font-medium text-slate-200 line-clamp-2 leading-snug">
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
        <div class="bg-slate-900/60 border border-slate-800 rounded-2xl p-8 text-center text-slate-400">
          Selecciona o ajusta los filtros para visualizar los enunciados y figuras de los exámenes.
        </div>
      `;
      return;
    }

    const p = this.filteredProblems[this.currentProblemIndex];

    const conceptosHtml = p.conceptosClave
      ? `
        <div class="mb-6 p-4 rounded-xl bg-slate-800/40 border border-slate-800">
          <h5 class="text-xs font-semibold uppercase tracking-wider text-cyan-400 mb-2">💡 Conceptos y Modelos Clave:</h5>
          <ul class="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs md:text-sm text-slate-300">
            ${p.conceptosClave
              .map(
                (c) =>
                  `<li class="flex items-center gap-2"><span class="text-cyan-500">▪</span> ${c}</li>`
              )
              .join('')}
          </ul>
        </div>
      `
      : '';

    const guidedQuestionsHtml = (p.guidedQuestions || [])
      .map(
        (gq, qIdx) => `
        <div class="p-4 rounded-xl bg-slate-800/50 border border-slate-700/60">
          <div class="flex items-start justify-between gap-3 mb-2">
            <h5 class="text-sm font-semibold text-slate-200">${gq.question}</h5>
            <button 
              onclick="document.getElementById('sol-gq-${qIdx}').classList.toggle('hidden')"
              class="px-3 py-1 bg-cyan-900/60 hover:bg-cyan-800/60 border border-cyan-700/60 text-cyan-200 text-xs rounded-lg transition"
            >
              Ver Solución
            </button>
          </div>
          <div id="sol-gq-${qIdx}" class="hidden mt-3 pt-3 border-t border-slate-700/80 animate-fade-in text-xs md:text-sm">
            <p class="font-bold text-emerald-400 mb-1">Resultado: ${gq.answer}</p>
            <p class="text-slate-300 leading-relaxed">${gq.explanation}</p>
          </div>
        </div>
      `
      )
      .join('');

    viewContainer.innerHTML = `
      <div class="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 md:p-8 backdrop-blur-sm shadow-xl">
        <div class="flex flex-wrap items-center justify-between gap-3 mb-4 pb-4 border-b border-slate-800">
          <div>
            <span class="px-2.5 py-1 text-xs font-semibold rounded uppercase tracking-wider ${
              p.tipo === 'cerrado'
                ? 'bg-amber-950/80 text-amber-300 border border-amber-700/50'
                : p.tipo === 'abierto'
                ? 'bg-cyan-950/80 text-cyan-300 border border-cyan-700/50'
                : 'bg-purple-950/80 text-purple-300 border border-purple-700/50'
            }">
              Sistema ${p.tipo}
            </span>
            <span class="ml-2 text-xs text-slate-400 font-mono">Temas: ${p.temas.join(', ')}</span>
          </div>
          <a href="${p.image}" target="_blank" class="text-xs text-cyan-400 hover:text-cyan-300 underline flex items-center gap-1">
            🔍 Abrir enunciado original a pantalla completa
          </a>
        </div>

        <h2 class="text-lg md:text-xl font-bold text-slate-100 mb-4">${p.title}</h2>

        <!-- IMAGEN DEL ENUNCIADO / FIGURA -->
        <div class="mb-6 rounded-2xl overflow-hidden border border-slate-700 bg-slate-950 p-2 shadow-inner">
          <div class="text-xs font-semibold text-slate-400 px-3 py-1 flex items-center justify-between">
            <span>📷 Enunciado y Diagrama Oficial del Examen</span>
            <span class="text-slate-500">Haz clic en la imagen para ampliar</span>
          </div>
          <a href="${p.image}" target="_blank" title="Clic para ampliar imagen">
            <img 
              src="${p.image}" 
              alt="${p.title}" 
              class="w-full max-h-[520px] object-contain rounded-xl hover:opacity-95 transition bg-white"
              loading="lazy"
            />
          </a>
        </div>

        <!-- TEXTO DEL ENUNCIADO -->
        <div class="mb-6 p-4 rounded-xl bg-slate-800/30 border border-slate-800/80 text-sm text-slate-300 leading-relaxed katex-render">
          <h5 class="text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">Enunciado Completo:</h5>
          <p>${p.enunciado}</p>
        </div>

        ${conceptosHtml}

        <!-- PREGUNTAS DEL EXAMEN -->
        <div class="space-y-3">
          <h4 class="text-sm font-bold text-slate-200 uppercase tracking-wider text-cyan-400">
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
