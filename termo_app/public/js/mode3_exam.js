// ============================================================
// MODO 3: MODO EXAMEN OFICIAL APARTADO POR APARTADO
// Filtro por temas y tipo (Abierto / Cerrado / Mixto)
// Enseña el examen entero y resuelve apartado por apartado (1 por 1)
// 3 intentos por cada pregunta con margen de error del 4% (±4%)
// ============================================================

window.Mode3Exam = {
  exams: [],
  filteredExams: [],
  currentExamIndex: 0,
  currentApartadoIndex: 0,
  activeTypeFilter: 'todos',
  selectedTemas: new Set([1, 2, 3, 4, 5, 6]),
  
  // Estado del examen en curso:
  // { [apartadoIndex]: { attemptsLeft: 3, userHistory: [], isSolved: false, isCorrect: false, score: 0 } }
  examState: {},

  async init() {
    try {
      const resp = await fetch('data/exams_bank.json');
      this.exams = await resp.json();
    } catch (e) {
      console.error('Error cargando exámenes oficiales:', e);
      this.exams = [];
    }

    this.bindControls();
    this.applyFilters();
  },

  bindControls() {
    // Tipo de sistema: Abierto / Cerrado / Mixto / Todos
    const typeButtons = document.querySelectorAll('.exam-type-btn');
    typeButtons.forEach((btn) => {
      btn.onclick = () => {
        typeButtons.forEach((b) => b.classList.remove('active-type-filter'));
        btn.classList.add('active-type-filter');
        this.activeTypeFilter = btn.dataset.type;
        this.applyFilters();
      };
    });

    // Checkboxes de temas
    const temaCbs = document.querySelectorAll('.exam-tema-checkbox');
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
    this.filteredExams = this.exams.filter((ex) => {
      const matchesType =
        this.activeTypeFilter === 'todos' || ex.tipo === this.activeTypeFilter;
      const matchesTema = ex.temas.some((t) => this.selectedTemas.has(t));
      return matchesType && matchesTema;
    });

    this.currentExamIndex = 0;
    this.startExam(0);
  },

  startExam(examIdx) {
    this.currentExamIndex = examIdx;
    this.currentApartadoIndex = 0;
    this.examState = {};

    const exam = this.filteredExams[examIdx];
    if (exam && exam.apartados) {
      exam.apartados.forEach((ap, idx) => {
        this.examState[idx] = {
          attemptsLeft: 3,
          userHistory: [],
          isSolved: false,
          isCorrect: false,
          score: 0
        };
      });
    }

    this.renderExamSelector();
    this.renderExamView();
  },

  renderExamSelector() {
    const selectorContainer = document.getElementById('exam-selector-container');
    if (!selectorContainer) return;

    if (this.filteredExams.length === 0) {
      selectorContainer.innerHTML = `
        <div class="text-sm text-slate-500 py-2">No hay exámenes que coincidan con los filtros.</div>
      `;
      return;
    }

    selectorContainer.innerHTML = this.filteredExams
      .map((ex, idx) => {
        const isCurrent = idx === this.currentExamIndex;
        return `
          <button 
            onclick="Mode3Exam.startExam(${idx})"
            class="px-4 py-2 rounded-xl text-xs font-semibold transition border ${
              isCurrent
                ? 'bg-cyan-600 border-cyan-400 text-white shadow-lg'
                : 'bg-slate-800 hover:bg-slate-700 border-slate-700 text-slate-300'
            }"
          >
            ${ex.title}
          </button>
        `;
      })
      .join('');
  },

  renderExamView() {
    const container = document.getElementById('exam-active-container');
    if (!container) return;

    if (this.filteredExams.length === 0) {
      container.innerHTML = `
        <div class="bg-slate-900/60 border border-slate-800 rounded-2xl p-8 text-center text-slate-400">
          Ajusta los filtros de temas o tipo de sistema para cargar exámenes oficiales.
        </div>
      `;
      return;
    }

    const exam = this.filteredExams[this.currentExamIndex];
    const totalApartados = exam.apartados.length;
    const ap = exam.apartados[this.currentApartadoIndex];
    const state = this.examState[this.currentApartadoIndex];

    // Cálculo de puntuación acumulada
    let totalScore = 0;
    let completedCount = 0;
    Object.values(this.examState).forEach((st) => {
      totalScore += st.score;
      if (st.isSolved) completedCount++;
    });
    const maxScore = totalApartados * 10;
    const gradeOutOf10 = totalApartados > 0 ? (totalScore / maxScore) * 10 : 0;

    // Indicador visual de pasos (breadcrumbs 1, 2, 3...) con desbloqueo secuencial 1 a 1
    let maxUnlockedIdx = 0;
    for (let i = 0; i < totalApartados; i++) {
      if (this.examState[i]?.isSolved) {
        maxUnlockedIdx = Math.min(totalApartados - 1, i + 1);
      } else {
        maxUnlockedIdx = i;
        break;
      }
    }

    const stepsHtml = exam.apartados
      .map((a, idx) => {
        const st = this.examState[idx];
        const isLocked = idx > maxUnlockedIdx;
        let colorClass = 'bg-slate-800 text-slate-400 border-slate-700';
        if (st.isSolved) {
          colorClass = st.isCorrect
            ? 'bg-emerald-600 text-white border-emerald-400'
            : 'bg-rose-600 text-white border-rose-400';
        } else if (idx === this.currentApartadoIndex) {
          colorClass = 'bg-cyan-600 text-white border-cyan-400 ring-2 ring-cyan-400/50';
        } else if (isLocked) {
          colorClass = 'bg-slate-900 text-slate-600 border-slate-800 cursor-not-allowed opacity-50';
        }
        return `
          <button 
            onclick="Mode3Exam.goToApartado(${idx})"
            ${isLocked ? 'disabled' : ''}
            class="w-8 h-8 rounded-full border flex items-center justify-center text-xs font-bold transition ${colorClass}"
            title="${isLocked ? 'Resuelve el apartado anterior para desbloquear' : 'Apartado ' + a.num}"
          >
            ${isLocked ? '🔒' : a.num}
          </button>
        `;
      })
      .join('');

    // Historial de intentos
    const attemptsListHtml = state.userHistory
      .map(
        (h) => `
        <div class="flex items-center justify-between text-xs py-1 px-3 rounded bg-slate-800/80 mb-1">
          <span class="text-slate-300 font-mono">Intento ${h.attempt}: <strong>${h.val} ${ap.unidad}</strong></span>
          <span class="${h.correct ? 'text-emerald-400 font-bold' : 'text-rose-400'}">
            ${h.correct ? '✓ Correcto (dentro del 4%)' : `✗ Error (${(h.diffPct * 100).toFixed(1)}% desvío)`}
          </span>
        </div>
      `
      )
      .join('');

    // Feedback del estado actual
    let feedbackBoxHtml = '';
    if (state.isSolved) {
      if (state.isCorrect) {
        feedbackBoxHtml = `
          <div class="mt-4 p-4 rounded-xl bg-emerald-950/40 border border-emerald-500/60 animate-fade-in">
            <div class="flex items-center justify-between mb-2">
              <span class="text-emerald-300 font-bold text-sm">🎉 ¡Apartado Superado con Éxito!</span>
              <span class="text-xs bg-emerald-600/80 text-white px-2.5 py-0.5 rounded font-mono font-bold">+${state.score} pts</span>
            </div>
            <p class="text-xs text-slate-300 leading-relaxed mb-2">${ap.explicacion}</p>
            <div class="text-xs text-emerald-400 font-mono font-bold">Solución oficial: ${ap.solucion} ${ap.unidad} (Tolerancia ±4%)</div>
          </div>
        `;
      } else {
        feedbackBoxHtml = `
          <div class="mt-4 p-4 rounded-xl bg-rose-950/40 border border-rose-500/60 animate-fade-in">
            <div class="flex items-center justify-between mb-2">
              <span class="text-rose-300 font-bold text-sm">⚠️ Agotados los 3 intentos</span>
              <span class="text-xs bg-rose-600/80 text-white px-2.5 py-0.5 rounded font-mono font-bold">0 pts</span>
            </div>
            <p class="text-xs text-slate-300 leading-relaxed mb-2">${ap.explicacion}</p>
            <div class="text-xs text-amber-400 font-mono font-bold">Solución oficial exacta: ${ap.solucion} ${ap.unidad}</div>
          </div>
        `;
      }
    } else if (state.attemptsLeft < 3) {
      // Pistas tras fallos
      feedbackBoxHtml = `
        <div class="mt-4 p-3.5 rounded-xl bg-amber-950/30 border border-amber-500/40 animate-fade-in">
          <div class="text-xs font-semibold text-amber-300 mb-1 flex items-center gap-1.5">
            <span>💡 Pista de Ayuda (Intento ${4 - state.attemptsLeft} de 3):</span>
          </div>
          <p class="text-xs text-slate-300 leading-relaxed">${ap.hint}</p>
          <div class="mt-2 text-xs text-slate-400 font-mono">
            Te quedan <strong class="text-amber-400">${state.attemptsLeft}</strong> intentos. Margen admisible: ±4%
          </div>
        </div>
      `;
    }

    container.innerHTML = `
      <div class="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 md:p-8 backdrop-blur-sm shadow-xl space-y-6">
        
        <!-- CABECERA EXAMEN -->
        <div class="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-800">
          <div>
            <div class="flex items-center gap-2 mb-1">
              <span class="px-2.5 py-0.5 text-xs font-bold rounded uppercase tracking-wider ${
                exam.tipo === 'cerrado'
                  ? 'bg-amber-950 text-amber-300 border border-amber-700/50'
                  : 'bg-cyan-950 text-cyan-300 border border-cyan-700/50'
              }">
                Sistema ${exam.tipo}
              </span>
              <span class="text-xs text-slate-400 font-mono">Margen de error: ±4%</span>
            </div>
            <h2 class="text-lg md:text-xl font-bold text-slate-100">${exam.title}</h2>
          </div>

          <!-- NOTA PROVISIONAL -->
          <div class="bg-slate-800/80 border border-slate-700 rounded-xl px-4 py-2 text-right">
            <div class="text-xs text-slate-400">Nota Provisional:</div>
            <div class="text-lg font-bold ${gradeOutOf10 >= 5 ? 'text-emerald-400' : 'text-amber-400'} font-mono">
              ${gradeOutOf10.toFixed(2)} / 10.00
            </div>
          </div>
        </div>

        <!-- VISOR DEL ENUNCIADO COMPLETO DEL EXAMEN (COLAPSABLE / SIEMPRE VISIBLE) -->
        <div class="rounded-xl border border-slate-700/80 bg-slate-950 p-4">
          <div class="flex items-center justify-between cursor-pointer" onclick="document.getElementById('full-exam-img-body').classList.toggle('hidden')">
            <span class="text-xs font-bold uppercase tracking-wider text-cyan-400 flex items-center gap-1.5">
              <span>📋</span> Enunciado y Diagrama Oficial del Examen (Clic para plegar/desplegar)
            </span>
            <span class="text-xs text-slate-400 underline">Alternar vista</span>
          </div>

          <div id="full-exam-img-body" class="mt-3 space-y-3">
            <p class="text-xs md:text-sm text-slate-300 leading-relaxed bg-slate-900/60 p-3 rounded-lg border border-slate-800 katex-render">
              ${exam.enunciado}
            </p>
            <div class="border border-slate-800 rounded-xl overflow-hidden bg-white max-h-[420px] flex justify-center">
              <img src="${exam.fullImage}" alt="Examen Completo" class="object-contain max-h-[420px]" />
            </div>
          </div>
        </div>

        <!-- BREADCRUMBS DE APARTADOS -->
        <div class="flex items-center justify-between gap-3 pt-2">
          <div class="flex items-center gap-2 flex-wrap">
            <span class="text-xs font-semibold text-slate-400 mr-1">Apartados:</span>
            ${stepsHtml}
          </div>
          <span class="text-xs text-slate-400 font-mono">
            Apartado ${this.currentApartadoIndex + 1} de ${totalApartados}
          </span>
        </div>

        <!-- TARJETA DEL APARTADO ACTUAL -->
        <div class="p-6 rounded-2xl bg-slate-800/40 border border-slate-700/80 space-y-4">
          <div class="flex items-center justify-between">
            <h3 class="text-base md:text-lg font-bold text-slate-100">
              Apartado ${ap.num}: <span class="text-cyan-300">${ap.titulo}</span>
            </h3>
            <span class="text-xs text-slate-400 font-mono">
              Intentos restantes: <strong class="text-cyan-400 font-bold">${state.attemptsLeft}</strong> / 3
            </span>
          </div>

          <p class="text-sm md:text-base text-slate-200 leading-relaxed">
            ${ap.enunciado}
          </p>

          <!-- ENTRADA DE RESPUESTA NUMÉRICA -->
          <div class="pt-2">
            <form onsubmit="Mode3Exam.checkAnswer(event)" class="flex flex-wrap items-center gap-3">
              <div class="relative flex-1 min-w-[200px]">
                <input 
                  type="number" 
                  step="any"
                  id="exam-user-input"
                  placeholder="Introduce tu valor numérico"
                  ${state.isSolved ? 'disabled' : ''}
                  required
                  class="w-full bg-slate-900 border border-slate-700 focus:border-cyan-500 rounded-xl pl-4 pr-16 py-2.5 text-slate-100 placeholder-slate-500 font-mono text-sm focus:outline-none focus:ring-1 focus:ring-cyan-500 disabled:opacity-50"
                />
                <span class="absolute right-3.5 top-2.5 text-xs text-slate-400 font-bold font-mono">
                  ${ap.unidad}
                </span>
              </div>

              <button 
                type="submit" 
                ${state.isSolved ? 'disabled' : ''}
                class="px-5 py-2.5 bg-cyan-600 hover:bg-cyan-500 disabled:opacity-50 text-white text-xs font-bold rounded-xl transition shadow-md"
              >
                Comprobar (±4%)
              </button>
            </form>
          </div>

          <!-- HISTORIAL DE INTENTOS -->
          ${attemptsListHtml ? `<div class="mt-3 pt-3 border-t border-slate-800">${attemptsListHtml}</div>` : ''}

          <!-- FEEDBACK Y SOLUCIÓN -->
          ${feedbackBoxHtml}
        </div>

        <!-- BOTONES DE NAVEGACIÓN ENTRE APARTADOS -->
        <div class="flex items-center justify-between pt-2">
          <button 
            onclick="Mode3Exam.prevApartado()"
            ${this.currentApartadoIndex === 0 ? 'disabled' : ''}
            class="px-4 py-2 bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-slate-300 text-xs font-semibold rounded-xl transition border border-slate-700"
          >
            ← Apartado Anterior
          </button>

          <div class="flex items-center gap-2">
            <button 
              onclick="Mode3Exam.restartExam()"
              class="px-3 py-2 text-xs text-slate-400 hover:text-slate-200 transition"
            >
              Reiniciar Examen
            </button>
            
            <button 
              onclick="Mode3Exam.nextApartado()"
              ${this.currentApartadoIndex === totalApartados - 1 || !state.isSolved ? 'disabled' : ''}
              class="px-5 py-2 bg-cyan-600 hover:bg-cyan-500 disabled:opacity-40 disabled:cursor-not-allowed text-white text-xs font-bold rounded-xl transition shadow"
              title="${!state.isSolved ? 'Resuelve este apartado (o agota los 3 intentos) para pasar al siguiente' : ''}"
            >
              ${state.isSolved ? 'Siguiente Apartado →' : '🔒 Resuelve para continuar'}
            </button>
          </div>
        </div>

      </div>
    `;

    // Render KaTeX
    if (window.renderMathInElement) {
      window.renderMathInElement(container, {
        delimiters: [
          { left: '$$', right: '$$', display: true },
          { left: '$', right: '$', display: false }
        ],
        throwOnError: false
      });
    }

    const input = document.getElementById('exam-user-input');
    if (input && !state.isSolved) {
      input.focus();
    }
  },

  checkAnswer(e) {
    if (e) e.preventDefault();

    const state = this.examState[this.currentApartadoIndex];
    if (state.isSolved) return;

    const input = document.getElementById('exam-user-input');
    if (!input || !input.value) return;

    const userVal = parseFloat(input.value);
    const exam = this.filteredExams[this.currentExamIndex];
    const ap = exam.apartados[this.currentApartadoIndex];

    const targetVal = ap.solucion;
    const margin = ap.margen || 0.04; // 4% de margen
    const diff = Math.abs(userVal - targetVal);
    const diffPct = Math.abs(diff / (targetVal === 0 ? 1 : targetVal));
    const isCorrect = diffPct <= margin;

    state.attemptsLeft--;
    state.userHistory.push({
      attempt: 3 - state.attemptsLeft,
      val: userVal,
      diffPct: diffPct,
      correct: isCorrect
    });

    if (isCorrect) {
      state.isSolved = true;
      state.isCorrect = true;
      // Puntuación: Intento 1 = 10 pts, Intento 2 = 7 pts, Intento 3 = 4 pts
      const attemptNum = 3 - state.attemptsLeft;
      state.score = attemptNum === 1 ? 10 : attemptNum === 2 ? 7 : 4;
    } else {
      if (state.attemptsLeft <= 0) {
        state.isSolved = true;
        state.isCorrect = false;
        state.score = 0;
      }
    }

    this.renderExamView();
  },

  goToApartado(idx) {
    // Solo permite ir a apartados resueltos o al siguiente inmediato tras el último resuelto
    if (idx === 0 || this.examState[idx]?.isSolved || this.examState[idx - 1]?.isSolved) {
      this.currentApartadoIndex = idx;
      this.renderExamView();
    }
  },

  nextApartado() {
    const exam = this.filteredExams[this.currentExamIndex];
    const currentSt = this.examState[this.currentApartadoIndex];
    if (currentSt?.isSolved && this.currentApartadoIndex < exam.apartados.length - 1) {
      this.currentApartadoIndex++;
      this.renderExamView();
    }
  },

  prevApartado() {
    if (this.currentApartadoIndex > 0) {
      this.currentApartadoIndex--;
      this.renderExamView();
    }
  },

  restartExam() {
    this.startExam(this.currentExamIndex);
  }
};
