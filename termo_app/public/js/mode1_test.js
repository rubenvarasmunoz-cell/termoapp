// ============================================================
// MODO 1: TEST CONCEPTUAL DE TEORÍA
// Elección múltiple, selección de temas, explicación detallada
// y referencia exacta al temario (teoria_termo y apuntes UPM)
// ============================================================

window.Mode1Test = {
  questions: [],
  filteredQuestions: [],
  currentIndex: 0,
  score: 0,
  answeredCount: 0,
  userAnswers: {}, // { [index]: selectedOptionIndex }
  selectedTemas: new Set([1, 2, 3, 4, 5, 6]),

  async init() {
    try {
      const resp = await fetch('data/test_questions.json');
      this.questions = await resp.json();
    } catch (e) {
      console.error('Error cargando preguntas de test:', e);
      this.questions = [];
    }

    this.bindTemaCheckboxes();
    this.filterAndReset();
  },

  bindTemaCheckboxes() {
    const checkboxes = document.querySelectorAll('.tema-filter-checkbox');
    checkboxes.forEach((cb) => {
      cb.checked = true;
      cb.onchange = () => {
        const tema = parseInt(cb.dataset.tema);
        if (cb.checked) {
          this.selectedTemas.add(tema);
        } else {
          this.selectedTemas.delete(tema);
        }
        this.filterAndReset();
      };
    });

    const selectAllBtn = document.getElementById('btn-select-all-temas');
    if (selectAllBtn) {
      selectAllBtn.onclick = () => {
        checkboxes.forEach((cb) => (cb.checked = true));
        this.selectedTemas = new Set([1, 2, 3, 4, 5, 6]);
        this.filterAndReset();
      };
    }

    const deselectAllBtn = document.getElementById('btn-deselect-all-temas');
    if (deselectAllBtn) {
      deselectAllBtn.onclick = () => {
        checkboxes.forEach((cb) => (cb.checked = false));
        this.selectedTemas.clear();
        this.filterAndReset();
      };
    }

    const prevBtn = document.getElementById('btn-test-prev');
    if (prevBtn) {
      prevBtn.onclick = () => {
        if (this.currentIndex > 0) {
          this.currentIndex--;
          this.renderQuestion();
        }
      };
    }

    const nextBtn = document.getElementById('btn-test-next');
    if (nextBtn) {
      nextBtn.onclick = () => {
        if (this.currentIndex < this.filteredQuestions.length - 1) {
          this.currentIndex++;
          this.renderQuestion();
        }
      };
    }

    const restartBtn = document.getElementById('btn-test-restart');
    if (restartBtn) {
      restartBtn.onclick = () => this.filterAndReset();
    }

    const shuffleBtn = document.getElementById('btn-test-shuffle');
    if (shuffleBtn) {
      shuffleBtn.onclick = () => {
        this.filterAndReset(true);
      };
    }
  },

  filterAndReset(shuffle = false) {
    this.filteredQuestions = this.questions.filter((q) =>
      this.selectedTemas.has(q.tema)
    );
    if (shuffle) {
      for (let i = this.filteredQuestions.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [this.filteredQuestions[i], this.filteredQuestions[j]] = [
          this.filteredQuestions[j],
          this.filteredQuestions[i]
        ];
      }
    }
    this.currentIndex = 0;
    this.score = 0;
    this.answeredCount = 0;
    this.userAnswers = {};
    this.updateScoreboard();
    this.renderQuestion();
  },

  updateScoreboard() {
    const total = this.filteredQuestions.length;
    const progressEl = document.getElementById('test-progress-text');
    if (progressEl) {
      progressEl.textContent = total > 0 ? `Pregunta ${this.currentIndex + 1} de ${total}` : '0 preguntas';
    }
    const scoreEl = document.getElementById('test-score-text');
    if (scoreEl) {
      scoreEl.textContent = `Aciertos: ${this.score} / ${this.answeredCount}`;
    }
    const barEl = document.getElementById('test-progress-bar');
    if (barEl) {
      const pct = total > 0 ? ((this.currentIndex + 1) / total) * 100 : 0;
      barEl.style.width = pct + '%';
    }
  },

  renderQuestion() {
    const container = document.getElementById('test-card-container');
    if (!container) return;

    if (this.filteredQuestions.length === 0) {
      container.innerHTML = `
        <div class="text-center py-12 bg-slate-900/60 rounded-2xl border border-slate-800 p-8">
          <p class="text-slate-400 text-lg mb-4">No hay preguntas disponibles para los temas seleccionados.</p>
          <p class="text-sm text-slate-500">Selecciona al menos un tema en los filtros superiores para comenzar.</p>
        </div>
      `;
      return;
    }

    const q = this.filteredQuestions[this.currentIndex];
    const isAnswered = this.userAnswers.hasOwnProperty(this.currentIndex);
    const selectedOption = isAnswered ? this.userAnswers[this.currentIndex] : null;

    let optionsHtml = '';
    const letters = ['a', 'b', 'c', 'd'];

    q.options.forEach((optText, optIdx) => {
      let btnClass = 'bg-slate-800/80 hover:bg-slate-700/80 border-slate-700 text-slate-200';
      let badgeClass = 'bg-slate-700 text-slate-300';
      let icon = '';

      if (isAnswered) {
        if (optIdx === q.correctIndex) {
          btnClass = 'bg-emerald-950/60 border-emerald-500 text-emerald-200 ring-1 ring-emerald-500';
          badgeClass = 'bg-emerald-600 text-white font-bold';
          icon = '✓';
        } else if (optIdx === selectedOption) {
          btnClass = 'bg-rose-950/60 border-rose-500 text-rose-200 ring-1 ring-rose-500';
          badgeClass = 'bg-rose-600 text-white font-bold';
          icon = '✗';
        } else {
          btnClass = 'bg-slate-900/40 border-slate-800 text-slate-500 opacity-60';
        }
      }

      optionsHtml += `
        <button 
          class="w-full text-left p-4 rounded-xl border transition-all flex items-start gap-3.5 ${btnClass}"
          ${isAnswered ? 'disabled' : `onclick="Mode1Test.selectAnswer(${optIdx})"`}
        >
          <span class="w-7 h-7 rounded-lg flex items-center justify-center text-xs shrink-0 mt-0.5 ${badgeClass}">
            ${icon || letters[optIdx].toUpperCase()}
          </span>
          <div class="flex-1 font-medium text-sm md:text-base leading-relaxed katex-render">
            ${optText}
          </div>
        </button>
      `;
    });

    let explanationHtml = '';
    if (isAnswered) {
      const isCorrect = selectedOption === q.correctIndex;
      explanationHtml = `
        <div class="mt-6 p-5 rounded-2xl border ${isCorrect ? 'bg-emerald-950/30 border-emerald-500/40' : 'bg-rose-950/30 border-rose-500/40'} animate-fade-in">
          <div class="flex items-center gap-2 mb-2 font-bold ${isCorrect ? 'text-emerald-400' : 'text-rose-400'}">
            <span class="text-xl">${isCorrect ? '🎉 ¡Respuesta Correcta!' : '⚠️ Respuesta Incorrecta'}</span>
          </div>
          
          <div class="mb-4">
            <h5 class="text-xs uppercase tracking-wider font-semibold text-slate-400 mb-1">¿Por qué es así?</h5>
            <p class="text-slate-300 text-sm md:text-base leading-relaxed katex-render">
              ${q.explanation}
            </p>
          </div>

          <div class="pt-3 border-t border-slate-800 flex items-start gap-2">
            <span class="text-cyan-400 text-xs font-semibold shrink-0">📖 En el temario:</span>
            <span class="text-xs font-medium text-cyan-300/90">${q.syllabusReference}</span>
          </div>
        </div>
      `;
    }

    container.innerHTML = `
      <div class="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 md:p-8 backdrop-blur-sm shadow-xl">
        <div class="flex flex-wrap items-center justify-between gap-2 mb-4 pb-4 border-b border-slate-800">
          <span class="px-3 py-1 bg-cyan-950/60 border border-cyan-700/50 text-cyan-300 text-xs font-semibold rounded-full">
            ${q.temaTitle}
          </span>
          <span class="px-2.5 py-0.5 bg-slate-800 border border-slate-700 text-amber-300 text-xs font-mono rounded-full">
            📄 ${q.source || q.id}
          </span>
        </div>

        <h3 class="text-base md:text-lg font-semibold text-slate-100 mb-6 leading-relaxed katex-render">
          ${q.question}
        </h3>

        <div class="space-y-3">
          ${optionsHtml}
        </div>

        ${explanationHtml}
      </div>
    `;

    // Renderizar fórmulas con KaTeX si está disponible
    if (window.renderMathInElement) {
      window.renderMathInElement(container, {
        delimiters: [
          { left: '$$', right: '$$', display: true },
          { left: '$', right: '$', display: false }
        ],
        throwOnError: false
      });
    }

    this.updateScoreboard();
  },

  selectAnswer(optIdx) {
    if (this.userAnswers.hasOwnProperty(this.currentIndex)) return;

    const q = this.filteredQuestions[this.currentIndex];
    this.userAnswers[this.currentIndex] = optIdx;
    this.answeredCount++;
    if (optIdx === q.correctIndex) {
      this.score++;
    }

    this.renderQuestion();
  }
};
