// ============================================================
// APP CONTROLLER PRINCIPAL
// Manejo de pestañas, carga de teoría con gráficas/simulaciones
// y ejercicios de ejemplo por tema, más archivo de exámenes
// ============================================================

window.TermoApp = {
  currentTab: 'teoria',
  theoryTopics: [],
  currentTheoryTema: 1,

  async init() {
    this.bindNavigation();
    await this.loadTheory();
    this.renderExamArchive();

    // Inicializar submódulos
    if (window.Mode1Test) window.Mode1Test.init();
    if (window.Mode2Problems) window.Mode2Problems.init();
    if (window.Mode3Exam) window.Mode3Exam.init();
    if (window.AITutor) window.AITutor.init();

    // Renderizar iconos de Lucide
    if (window.lucide) {
      window.lucide.createIcons();
    }
  },

  bindNavigation() {
    const navButtons = document.querySelectorAll('.nav-tab-btn');
    navButtons.forEach((btn) => {
      btn.onclick = () => {
        const tab = btn.dataset.tab;
        this.switchTab(tab);
      };
    });
  },

  switchTab(tabName) {
    this.currentTab = tabName;

    const navButtons = document.querySelectorAll('.nav-tab-btn');
    navButtons.forEach((btn) => {
      if (btn.dataset.tab === tabName) {
        btn.classList.add('nav-tab-active');
        btn.classList.remove('nav-tab-inactive');
      } else {
        btn.classList.remove('nav-tab-active');
        btn.classList.add('nav-tab-inactive');
      }
    });

    const tabPanels = document.querySelectorAll('.tab-panel');
    tabPanels.forEach((panel) => {
      if (panel.id === `tab-${tabName}`) {
        panel.classList.remove('hidden');
      } else {
        panel.classList.add('hidden');
      }
    });

    if (tabName === 'simulaciones') {
      this.initCanvasSimulations();
    } else if (tabName === 'teoria') {
      this.mountCurrentTopicSimulation();
    }

    if (window.renderMathInElement) {
      window.renderMathInElement(document.body, {
        delimiters: [
          { left: '$$', right: '$$', display: true },
          { left: '$', right: '$', display: false }
        ],
        throwOnError: false
      });
    }

    if (window.lucide) {
      window.lucide.createIcons();
    }
  },

  async loadTheory() {
    try {
      const resp = await fetch('data/theory_topics.json');
      this.theoryTopics = await resp.json();
      this.renderTheoryTopicsList();
      this.renderTheoryDetail(1);
    } catch (e) {
      console.error('Error cargando temario:', e);
    }
  },

  renderTheoryTopicsList() {
    const listCont = document.getElementById('theory-topics-nav');
    if (!listCont) return;

    listCont.innerHTML = this.theoryTopics
      .map((t) => {
        const isActive = t.id === this.currentTheoryTema;
        return `
          <button 
            onclick="TermoApp.renderTheoryDetail(${t.id})"
            class="w-full text-left p-3.5 rounded-xl border transition-all ${
              isActive
                ? 'bg-slate-800 border-cyan-500 text-white shadow-md ring-1 ring-cyan-500/40'
                : 'bg-slate-900/60 border-slate-800 hover:bg-slate-800/50 text-slate-400'
            }"
          >
            <div class="text-xs uppercase tracking-wider font-semibold text-cyan-400 mb-1">
              Tema ${t.id}
            </div>
            <div class="text-sm font-medium text-slate-200 line-clamp-2">
              ${t.title.replace(/^Tema\s+\d+:\s*/i, '')}
            </div>
          </button>
        `;
      })
      .join('');
  },

  renderTheoryDetail(temaId) {
    this.currentTheoryTema = temaId;
    this.renderTheoryTopicsList();

    const detailCont = document.getElementById('theory-content-container');
    if (!detailCont) return;

    const topic = this.theoryTopics.find((t) => t.id === temaId);
    if (!topic) return;

    const sectionsHtml = topic.sections
      .map(
        (sec) => `
        <div class="p-6 rounded-2xl bg-slate-900/80 border border-slate-800 shadow-lg space-y-4">
          <h3 class="text-base md:text-lg font-bold text-cyan-300">
            ${sec.title}
          </h3>

          <div class="text-sm md:text-base text-slate-300 leading-relaxed space-y-2 katex-render">
            ${this.formatTheoryText(sec.content)}
          </div>

          ${
            sec.formula
              ? `
            <div class="p-4 rounded-xl bg-slate-950/80 border border-slate-800 text-center font-mono text-cyan-400 overflow-x-auto text-sm md:text-base">
              $$${sec.formula}$$
            </div>
          `
              : ''
          }
        </div>
      `
      )
      .join('');

    const examplesHtml = (topic.ejerciciosEjemplo || [])
      .map(
        (ex, idx) => `
        <div class="p-5 rounded-2xl bg-slate-900/90 border border-emerald-800/40 shadow-md space-y-3">
          <div class="flex items-center justify-between gap-2">
            <h4 class="text-sm md:text-base font-bold text-emerald-300">📝 ${ex.titulo}</h4>
            <button
              onclick="document.getElementById('topic-ex-sol-${topic.id}-${idx}').classList.toggle('hidden')"
              class="px-3 py-1 rounded-lg bg-emerald-950/80 hover:bg-emerald-900/80 border border-emerald-700/60 text-emerald-300 text-xs font-semibold transition"
            >
              Ver Resolución
            </button>
          </div>
          <p class="text-sm text-slate-300 leading-relaxed katex-render">${ex.enunciado}</p>
          <div id="topic-ex-sol-${topic.id}-${idx}" class="hidden pt-3 border-t border-slate-800 text-xs md:text-sm text-slate-300 space-y-1.5 katex-render">
            <div class="text-emerald-400 font-semibold uppercase tracking-wider text-xs">Desarrollo paso a paso:</div>
            ${this.formatTheoryText(ex.resolucion)}
          </div>
        </div>
      `
      )
      .join('');

    detailCont.innerHTML = `
      <div class="space-y-6">
        <div class="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-800">
          <div>
            <span class="text-xs font-bold uppercase tracking-wider text-cyan-400 font-mono">
              Apuntes Oficiales ETSIAE (termo2017 & teoria_termo)
            </span>
            <h2 class="text-xl md:text-2xl font-bold text-slate-100">${topic.title}</h2>
          </div>
          <button 
            onclick="TermoApp.jumpToMode1WithTema(${topic.id})"
            class="px-4 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold transition shadow"
          >
            Practicar Test de este Tema →
          </button>
        </div>

        <p class="text-sm text-slate-400">${topic.description}</p>

        <!-- GRÁFICA Y SIMULACIÓN INTERACTIVA DEL TEMA -->
        <div class="p-5 rounded-2xl bg-slate-900/90 border border-cyan-800/40 shadow-xl space-y-3">
          <div class="flex items-center justify-between">
            <h3 class="text-sm md:text-base font-bold text-cyan-300 flex items-center gap-2">
              <span>📊</span> ${topic.simTitle || 'Gráfica y Simulación Interactiva'}
            </h3>
            <span class="text-[11px] text-slate-400 font-mono">Interactivo en tiempo real</span>
          </div>
          <div id="topic-simulation-mount"></div>
        </div>

        <!-- RESUMEN TEÓRICO Y FÓRMULAS -->
        <div class="space-y-5">
          ${sectionsHtml}
        </div>

        <!-- EJERCICIOS DE EJEMPLO DEL TEMA -->
        ${
          examplesHtml
            ? `
          <div class="space-y-4 pt-2">
            <h3 class="text-base font-bold text-emerald-400 uppercase tracking-wider">Ejercicios de Ejemplo Resueltos</h3>
            ${examplesHtml}
          </div>
        `
            : ''
        }
      </div>
    `;

    this.mountCurrentTopicSimulation();

    if (window.renderMathInElement) {
      window.renderMathInElement(detailCont, {
        delimiters: [
          { left: '$$', right: '$$', display: true },
          { left: '$', right: '$', display: false }
        ],
        throwOnError: false
      });
    }
  },

  mountCurrentTopicSimulation() {
    const topic = this.theoryTopics.find((t) => t.id === this.currentTheoryTema);
    const mountEl = document.getElementById('topic-simulation-mount');
    if (topic && topic.simId && mountEl && window.TermoSimulations) {
      window.TermoSimulations.mountForTopic(topic.simId, mountEl);
    }
  },

  formatTheoryText(text) {
    if (!text) return '';
    return text
      .replace(/\*\*(.*?)\*\*/g, '<strong class="text-white font-semibold">$1</strong>')
      .replace(/\n- /g, '<br/>• ')
      .replace(/\n\n/g, '<div class="h-2"></div>')
      .replace(/\n/g, '<br/>');
  },

  jumpToMode1WithTema(temaId) {
    if (window.Mode1Test) {
      window.Mode1Test.selectedTemas = new Set([temaId]);
      document.querySelectorAll('.tema-filter-checkbox').forEach((cb) => {
        cb.checked = parseInt(cb.dataset.tema) === temaId;
      });
      window.Mode1Test.filterAndReset();
    }
    this.switchTab('modo1');
  },

  initCanvasSimulations() {
    const canvasCycles = document.getElementById('canvas-sim-cycles');
    if (canvasCycles && window.TermoSimulations && !canvasCycles.dataset.initialized) {
      canvasCycles.dataset.initialized = 'true';
      window.TermoSimulations.cycles.init(canvasCycles);
    }

    const canvasPiston = document.getElementById('canvas-sim-piston');
    if (canvasPiston && window.TermoSimulations && !canvasPiston.dataset.initialized) {
      canvasPiston.dataset.initialized = 'true';
      window.TermoSimulations.piston.init(canvasPiston);
    }

    const canvasTurbo = document.getElementById('canvas-sim-turbo');
    if (canvasTurbo && window.TermoSimulations && !canvasTurbo.dataset.initialized) {
      canvasTurbo.dataset.initialized = 'true';
      window.TermoSimulations.turbomachinery.init(canvasTurbo);
    }
  },

  renderExamArchive() {
    const listCont = document.getElementById('exam-archive-grid');
    if (!listCont) return;

    const archive = [
      {
        year: '2025/2026',
        name: 'Ordinario Enero 2026',
        type: 'Abierto (Climatización de Cabina)',
        preview: 'assets/images/exam_ord_25_26_p1.png'
      },
      {
        year: '2025/2026',
        name: 'Extraordinario Junio 2026 (P1)',
        type: 'Cerrado (Propano Redlich-Kwong)',
        preview: 'assets/images/exam_extra_25_26_p1.png'
      },
      {
        year: '2025/2026',
        name: 'Examen Diciembre 2025 (P1)',
        type: 'Cerrado (Oxígeno, Muelle y Topes)',
        preview: 'assets/images/exam_2025_dic_p1_p0.png'
      },
      {
        year: '2025/2026',
        name: 'PEI 25-26 Oficial (5 Dic 2025)',
        type: 'Mixto (Banco de Ensayo Chorro de Aire)',
        preview: 'assets/images/exam_pei_25_26_p1.png'
      },
      {
        year: '2024/2025',
        name: 'Ordinario Enero 2025 (P2)',
        type: 'Abierto (Turbocompresor y CC Agua)',
        preview: 'assets/images/exam_ord_24_25_p1.png'
      },
      {
        year: '2024/2025',
        name: 'PEI 24-25 Oficial',
        type: 'Abierto (Ciclo Turbomaquinaria)',
        preview: 'assets/images/exam_pei_24_25_p1.png'
      },
      {
        year: '2024',
        name: 'Examen Enero 2024 (P1 - Moodle)',
        type: 'Cerrado (Gas Real, Muelle y Fricción)',
        preview: 'assets/images/exam_2024_enero_p1_p0.png'
      },
      {
        year: '2023/2024',
        name: 'Extraordinario Junio 2024 (P2)',
        type: 'Cerrado (Agua Bifásica y Muelle)',
        preview: 'assets/images/exam_extra_23_24_p1.png'
      },
      {
        year: '2023/2024',
        name: 'Problema 1 Noviembre 2023',
        type: 'Abierto (Plataforma Metano, Turbina)',
        preview: 'assets/images/exam_prob1_nov_2023_p0.png'
      },
      {
        year: '2023/2024',
        name: 'PEI 23-24 (Enunciado 5 Octubre)',
        type: 'Cerrado (Elevador de Avioneta, CO₂)',
        preview: 'assets/images/exam_enunciado_5_octubre_p0.png'
      }
    ];

    listCont.innerHTML = archive
      .map(
        (item) => `
        <div class="rounded-2xl bg-slate-900/80 border border-slate-800 p-4 flex flex-col justify-between hover:border-slate-700 transition">
          <div>
            <div class="flex items-center justify-between text-xs text-slate-400 mb-2 gap-2">
              <span class="font-mono text-cyan-400 font-bold shrink-0">${item.year}</span>
              <span class="px-2 py-0.5 rounded bg-slate-800 text-slate-300 font-medium truncate">${item.type}</span>
            </div>
            <h4 class="font-bold text-slate-100 text-sm mb-3">${item.name}</h4>
            <div class="rounded-xl overflow-hidden border border-slate-800 bg-white mb-3 max-h-48 flex items-center justify-center">
              <img src="${item.preview}" alt="${item.name}" class="object-contain max-h-48" loading="lazy" />
            </div>
          </div>
          <div class="flex items-center gap-2 pt-2">
            <a 
              href="${item.preview}" 
              target="_blank" 
              class="w-full text-center py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-cyan-300 text-xs font-semibold border border-slate-700 transition"
            >
              Ver Enunciado / Figura
            </a>
          </div>
        </div>
      `
      )
      .join('');
  }
};

window.addEventListener('DOMContentLoaded', () => {
  window.TermoApp.init();
});
