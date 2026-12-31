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
  excludeGenerated: false,
  questionLimit: null, // null = todas, entero > 0 = límite equitativo por tema
  lastPoolSize: 0,

  async init() {
    try {
      const resp = await fetch('data/test_questions.json?v=20261231b');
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

    const excludeGenCb = document.getElementById('toggle-exclude-generated');
    if (excludeGenCb) {
      excludeGenCb.checked = this.excludeGenerated;
      excludeGenCb.onchange = () => {
        this.excludeGenerated = excludeGenCb.checked;
        this.filterAndReset();
      };
    }

    const countSelect = document.getElementById('test-count-select');
    const customInput = document.getElementById('test-count-custom');
    if (countSelect) {
      countSelect.onchange = () => {
        const val = countSelect.value;
        if (val === 'all') {
          if (customInput) customInput.classList.add('hidden');
          this.questionLimit = null;
          this.filterAndReset();
        } else if (val === 'custom') {
          if (customInput) {
            customInput.classList.remove('hidden');
            customInput.focus();
            const parsed = parseInt(customInput.value, 10);
            this.questionLimit = !isNaN(parsed) && parsed >= 1 ? parsed : 1;
            customInput.value = this.questionLimit;
          } else {
            this.questionLimit = 12;
          }
          this.filterAndReset();
        } else {
          if (customInput) customInput.classList.add('hidden');
          this.questionLimit = parseInt(val, 10);
          this.filterAndReset();
        }
      };
    }
    if (customInput) {
      const handleCustom = () => {
        if (countSelect && countSelect.value !== 'custom') return;
        const parsed = parseInt(customInput.value, 10);
        if (!isNaN(parsed) && parsed >= 1) {
          this.questionLimit = parsed;
          this.filterAndReset();
        }
      };
      customInput.oninput = handleCustom;
      customInput.onchange = handleCustom;
    }
  },

  shuffleArray(arr) {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  },

  selectEquitableQuestions(pool, limit) {
    const buckets = new Map();
    pool.forEach((q) => {
      if (!buckets.has(q.tema)) buckets.set(q.tema, []);
      buckets.get(q.tema).push(q);
    });

    buckets.forEach((list) => this.shuffleArray(list));
    const temaOrder = this.shuffleArray(Array.from(buckets.keys()));

    const picked = [];
    while (picked.length < limit) {
      let addedInPass = false;
      for (const tema of temaOrder) {
        if (picked.length >= limit) break;
        const bucket = buckets.get(tema);
        if (bucket && bucket.length > 0) {
          picked.push(bucket.pop());
          addedInPass = true;
        }
      }
      if (!addedInPass) break;
    }

    return this.shuffleArray(picked);
  },

  filterAndReset(shuffle = false) {
    const pool = this.questions.filter((q) => {
      if (!this.selectedTemas.has(q.tema)) return false;
      if (this.excludeGenerated && q.isGenerated) return false;
      return true;
    });
    this.lastPoolSize = pool.length;

    if (this.questionLimit !== null && this.questionLimit > 0 && pool.length > 0) {
      this.filteredQuestions = this.selectEquitableQuestions(pool, this.questionLimit);
    } else {
      this.filteredQuestions = shuffle ? this.shuffleArray([...pool]) : pool;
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
    const distEl = document.getElementById('test-distribution-text');
    if (distEl) {
      if (this.questionLimit !== null && total > 0) {
        const counts = new Map();
        this.filteredQuestions.forEach((q) => {
          counts.set(q.tema, (counts.get(q.tema) || 0) + 1);
        });
        const parts = Array.from(counts.keys())
          .sort((a, b) => a - b)
          .map((t) => `T${t}: ${counts.get(t)}`);
        const maxNote = this.questionLimit > this.lastPoolSize ? ' · máx. disponibles' : '';
        distEl.textContent = `⚖️ Reparto equitativo (${total} preg.${maxNote}): ${parts.join(' · ')}`;
        distEl.classList.remove('hidden');
      } else {
        distEl.textContent = '';
        distEl.classList.add('hidden');
      }
    }
  },

  renderQuestion() {
    const container = document.getElementById('test-card-container');
    if (!container) return;

    if (this.filteredQuestions.length === 0) {
      const emptyMsg =
        this.excludeGenerated && this.selectedTemas.size > 0
          ? 'No hay preguntas oficiales disponibles para los temas seleccionados.'
          : 'No hay preguntas disponibles para los temas seleccionados.';
      const emptyHint =
        this.excludeGenerated && this.selectedTemas.size > 0
          ? 'Desactiva «Solo preguntas oficiales (sin generadas)» o selecciona otros temas.'
          : 'Selecciona al menos un tema en los filtros superiores para comenzar.';
      container.innerHTML = `
        <div class="sky-card text-center py-12 rounded-2xl p-8">
          <p class="text-sky-900 font-semibold text-lg mb-2">${emptyMsg}</p>
          <p class="text-sm text-slate-600">${emptyHint}</p>
        </div>
      `;
      this.updateScoreboard();
      return;
    }

    const q = this.filteredQuestions[this.currentIndex];
    const isAnswered = this.userAnswers.hasOwnProperty(this.currentIndex);
    const selectedOption = isAnswered ? this.userAnswers[this.currentIndex] : null;

    let optionsHtml = '';
    const letters = ['a', 'b', 'c', 'd'];

    q.options.forEach((optText, optIdx) => {
      let btnClass = 'bg-sky-50/90 hover:bg-sky-100 border-sky-200 text-slate-800';
      let badgeClass = 'bg-sky-200 text-sky-900 font-bold';
      let icon = '';

      if (isAnswered) {
        if (optIdx === q.correctIndex) {
          btnClass = 'bg-emerald-50 border-emerald-500 text-emerald-950 ring-1 ring-emerald-500';
          badgeClass = 'bg-emerald-600 text-white font-bold';
          icon = '✓';
        } else if (optIdx === selectedOption) {
          btnClass = 'bg-rose-50 border-rose-500 text-rose-950 ring-1 ring-rose-500';
          badgeClass = 'bg-rose-600 text-white font-bold';
          icon = '✗';
        } else {
          btnClass = 'bg-slate-50 border-slate-200 text-slate-500 opacity-75';
          badgeClass = 'bg-slate-200 text-slate-500';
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
        <div class="mt-6 p-5 rounded-2xl border ${isCorrect ? 'bg-emerald-50 border-emerald-300' : 'bg-rose-50 border-rose-300'} animate-fade-in">
          <div class="flex items-center gap-2 mb-2 font-bold ${isCorrect ? 'text-emerald-800' : 'text-rose-800'}">
            <span class="text-lg">${isCorrect ? '🎉 ¡Respuesta Correcta!' : '⚠️ Respuesta Incorrecta'}</span>
          </div>
          
          <div class="mb-4">
            <h5 class="text-xs uppercase tracking-wider font-bold text-slate-600 mb-1">¿Por qué es así?</h5>
            <p class="text-slate-800 text-sm md:text-base leading-relaxed katex-render">
              ${q.explanation}
            </p>
          </div>

          <div class="pt-3 border-t ${isCorrect ? 'border-emerald-200' : 'border-rose-200'} flex items-start gap-2">
            <span class="text-sky-800 text-xs font-bold shrink-0">📖 En el temario:</span>
            <span class="text-xs font-semibold text-sky-900">${q.syllabusReference}</span>
          </div>
        </div>
      `;
    }

    container.innerHTML = `
      <div class="sky-card rounded-2xl p-6 md:p-8">
        <div class="flex flex-wrap items-center justify-between gap-2 mb-4 pb-4 border-b border-sky-200">
          <span class="px-3 py-1 bg-sky-100 border border-sky-300 text-sky-900 text-xs font-bold rounded-full">
            ${q.temaTitle}
          </span>
          <span class="px-2.5 py-0.5 bg-amber-100 border border-amber-300 text-amber-900 text-xs font-mono font-semibold rounded-full">
            📄 ${q.source || q.id}
          </span>
        </div>

        <h3 class="text-base md:text-lg font-bold text-sky-950 mb-6 leading-relaxed katex-render">
          ${q.question}
        </h3>

        <div class="space-y-3">
          ${optionsHtml}
        </div>

        ${explanationHtml}
      </div>
    `;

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
    const isCorrect = optIdx === q.correctIndex;
    if (isCorrect) {
      this.score++;
    }

    if (window.TermoMascot) {
      window.TermoMascot.react(isCorrect);
    }

    this.renderQuestion();
  }
};
