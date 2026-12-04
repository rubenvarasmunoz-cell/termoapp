// ============================================================
// SIMULACIONES Y GRÁFICAS INTERACTIVAS POR TEMA (CANVAS 2D)
// Temas 1, 2, 3, 4, 5 y 6
// ============================================================

window.TermoSimulations = {
  // Helper: renderizar simulación según ID para el modal/panel de cada tema
  mountForTopic(simId, containerEl) {
    if (!containerEl) return;
    if (simId === 'relaxation') {
      containerEl.innerHTML = `
        <div class="space-y-4">
          <div class="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div class="p-3 rounded-xl bg-sky-50/95 border border-sky-200 shadow-sm">
              <label class="flex justify-between text-xs text-slate-700 font-semibold mb-1">
                <span>Tiempo proceso $\\log_{10}(t_p)$</span>
                <span id="sim-rel-tp-val" class="font-mono text-sky-700 font-bold">0.10 s</span>
              </label>
              <input id="sim-rel-tp" type="range" min="-5" max="3" step="0.1" value="-1" class="w-full accent-sky-600" />
            </div>
            <div class="p-3 rounded-xl bg-sky-50/95 border border-sky-200 shadow-sm">
              <label class="flex justify-between text-xs text-slate-700 font-semibold mb-1">
                <span>Pared del recipiente</span>
                <span id="sim-rel-wall-val" class="font-mono text-amber-700 font-bold">Diatérmana</span>
              </label>
              <select id="sim-rel-wall" class="w-full bg-white border border-sky-300 rounded-lg px-2 py-1 text-xs text-slate-800">
                <option value="diatermana">Diatérmana (permite calor)</option>
                <option value="adiabatica">Adiabática (aislada)</option>
              </select>
            </div>
            <div class="p-3 rounded-xl bg-sky-50/95 border border-sky-200 shadow-sm flex flex-col justify-center">
              <div class="text-[11px] text-slate-600 font-medium">Régimen resultante:</div>
              <div id="sim-rel-regime" class="text-xs md:text-sm font-bold text-emerald-700 mt-0.5">Adiabático + Eq. Mecánico</div>
            </div>
          </div>
          <canvas id="canvas-sim-relaxation" width="760" height="250" class="w-full rounded-xl border border-sky-200 bg-sky-50 shadow-inner"></canvas>
        </div>
      `;
      this.relaxation.init(document.getElementById('canvas-sim-relaxation'));
    } else if (simId === 'piston') {
      containerEl.innerHTML = `
        <div class="space-y-4">
          <div class="grid grid-cols-1 md:grid-cols-4 gap-3">
            <div class="p-3 rounded-xl bg-sky-50/95 border border-sky-200 shadow-sm">
              <label class="flex justify-between text-xs text-slate-700 font-semibold mb-1">
                <span>Fuente Térmica</span>
                <span id="topic-piston-heat-val" class="font-mono text-orange-600 font-bold">300 K</span>
              </label>
              <input id="topic-piston-heat" type="range" min="250" max="650" step="10" value="300" class="w-full accent-orange-600" />
            </div>
            <div class="p-3 rounded-xl bg-sky-50/95 border border-sky-200 shadow-sm">
              <label class="flex justify-between text-xs text-slate-700 font-semibold mb-1">
                <span>Fuerza Exterior</span>
                <span id="topic-piston-fext-val" class="font-mono text-rose-600 font-bold">0 kN</span>
              </label>
              <input id="topic-piston-fext" type="range" min="0" max="25" step="0.5" value="0" class="w-full accent-rose-600" />
            </div>
            <div class="p-3 rounded-xl bg-sky-50/95 border border-sky-200 shadow-sm text-xs space-y-1">
              <div class="flex justify-between"><span class="text-slate-600 font-medium">Presión p:</span><span id="topic-piston-p" class="font-mono text-sky-700 font-bold">135.2 kPa</span></div>
              <div class="flex justify-between"><span class="text-slate-600 font-medium">Temp T:</span><span id="topic-piston-t" class="font-mono text-amber-700 font-bold">300.0 K</span></div>
            </div>
            <div class="p-3 rounded-xl bg-sky-50/95 border border-sky-200 shadow-sm text-xs space-y-1">
              <div class="flex justify-between"><span class="text-slate-600 font-medium">Carrera Δx:</span><span id="topic-piston-pos" class="font-mono text-slate-800 font-bold">0.0 cm</span></div>
              <div class="flex justify-between"><span class="text-slate-600 font-medium">Topes:</span><span id="topic-piston-tope" class="font-mono text-emerald-700 font-bold">LIBRE</span></div>
            </div>
          </div>
          <canvas id="canvas-topic-piston" width="760" height="270" class="w-full rounded-xl border border-sky-200 bg-sky-50 shadow-inner"></canvas>
        </div>
      `;
      this.piston.init(document.getElementById('canvas-topic-piston'), {
        heatId: 'topic-piston-heat', heatValId: 'topic-piston-heat-val',
        fextId: 'topic-piston-fext', fextValId: 'topic-piston-fext-val',
        pId: 'topic-piston-p', tId: 'topic-piston-t', posId: 'topic-piston-pos', topeId: 'topic-piston-tope'
      });
    } else if (simId === 'cycles') {
      containerEl.innerHTML = `
        <div class="space-y-4">
          <div class="grid grid-cols-1 md:grid-cols-4 gap-3">
            <div class="p-3 rounded-xl bg-sky-50/95 border border-sky-200 shadow-sm">
              <label class="text-xs text-slate-600 font-medium block mb-1">Tipo de Ciclo</label>
              <select id="topic-cycle-type" class="w-full bg-white border border-sky-300 rounded-lg px-2 py-1 text-xs text-slate-800">
                <option value="carnot">Ciclo de Carnot</option>
                <option value="brayton">Ciclo Brayton (Turbina Gas)</option>
                <option value="otto">Ciclo Otto</option>
              </select>
            </div>
            <div class="p-3 rounded-xl bg-sky-50/95 border border-sky-200 shadow-sm">
              <label class="flex justify-between text-xs text-slate-700 font-semibold mb-1"><span>Foco Caliente $T_H$</span><span id="topic-th-val" class="font-mono text-rose-600 font-bold">1200 K</span></label>
              <input id="topic-th" type="range" min="600" max="1800" step="50" value="1200" class="w-full accent-rose-600" />
            </div>
            <div class="p-3 rounded-xl bg-sky-50/95 border border-sky-200 shadow-sm">
              <label class="flex justify-between text-xs text-slate-700 font-semibold mb-1"><span>Foco Frío $T_C$</span><span id="topic-tc-val" class="font-mono text-sky-700 font-bold">300 K</span></label>
              <input id="topic-tc" type="range" min="200" max="500" step="10" value="300" class="w-full accent-sky-600" />
            </div>
            <div class="p-3 rounded-xl bg-sky-50/95 border border-sky-200 shadow-sm text-xs flex flex-col justify-center">
              <div class="flex justify-between"><span class="text-slate-600 font-medium">Rendimiento $\\eta$:</span><span id="topic-eta-val" class="font-mono text-emerald-700 font-bold">75.0 %</span></div>
              <div class="flex justify-between"><span class="text-slate-600 font-medium">Trabajo neto:</span><span id="topic-wnet-val" class="font-mono text-amber-700 font-bold">-</span></div>
            </div>
          </div>
          <canvas id="canvas-topic-cycles" width="760" height="290" class="w-full rounded-xl border border-sky-200 bg-sky-50 shadow-inner"></canvas>
        </div>
      `;
      this.cycles.init(document.getElementById('canvas-topic-cycles'), {
        typeId: 'topic-cycle-type', thId: 'topic-th', thValId: 'topic-th-val',
        tcId: 'topic-tc', tcValId: 'topic-tc-val', etaId: 'topic-eta-val', wnetId: 'topic-wnet-val'
      });
    } else if (simId === 'turbomachinery') {
      containerEl.innerHTML = `
        <div class="space-y-4">
          <div class="grid grid-cols-1 md:grid-cols-4 gap-3">
            <div class="p-3 rounded-xl bg-sky-50/95 border border-sky-200 shadow-sm">
              <label class="flex justify-between text-xs text-slate-700 font-semibold mb-1"><span>Rel. Presiones $r_p$</span><span id="topic-turbo-rp-val" class="font-mono text-sky-700 font-bold">5.0</span></label>
              <input id="topic-turbo-rp" type="range" min="2" max="15" step="0.5" value="5" class="w-full accent-sky-600" />
            </div>
            <div class="p-3 rounded-xl bg-sky-50/95 border border-sky-200 shadow-sm">
              <label class="flex justify-between text-xs text-slate-700 font-semibold mb-1"><span>Rend. Compresor $\\eta_C$</span><span id="topic-turbo-etac-val" class="font-mono text-blue-700 font-bold">85 %</span></label>
              <input id="topic-turbo-etac" type="range" min="0.65" max="0.98" step="0.01" value="0.85" class="w-full accent-blue-600" />
            </div>
            <div class="p-3 rounded-xl bg-sky-50/95 border border-sky-200 shadow-sm">
              <label class="flex justify-between text-xs text-slate-700 font-semibold mb-1"><span>Rend. Turbina $\\eta_T$</span><span id="topic-turbo-etat-val" class="font-mono text-purple-700 font-bold">90 %</span></label>
              <input id="topic-turbo-etat" type="range" min="0.70" max="0.98" step="0.01" value="0.90" class="w-full accent-purple-600" />
            </div>
            <div class="p-3 rounded-xl bg-sky-50/95 border border-sky-200 shadow-sm text-xs space-y-1">
              <div class="flex justify-between"><span class="text-slate-600 font-medium">Potencia Neta:</span><span id="topic-turbo-wnet" class="font-mono text-emerald-700 font-bold">-</span></div>
              <div class="flex justify-between"><span class="text-slate-600 font-medium">Rend. Global:</span><span id="topic-turbo-eta" class="font-mono text-amber-700 font-bold">-</span></div>
            </div>
          </div>
          <canvas id="canvas-topic-turbo" width="760" height="260" class="w-full rounded-xl border border-sky-200 bg-sky-50 shadow-inner"></canvas>
        </div>
      `;
      this.turbomachinery.init(document.getElementById('canvas-topic-turbo'), {
        rpId: 'topic-turbo-rp', rpValId: 'topic-turbo-rp-val',
        etacId: 'topic-turbo-etac', etacValId: 'topic-turbo-etac-val',
        etatId: 'topic-turbo-etat', etatValId: 'topic-turbo-etat-val',
        wnetId: 'topic-turbo-wnet', etaId: 'topic-turbo-eta'
      });
    } else if (simId === 'realgas') {
      containerEl.innerHTML = `
        <div class="space-y-4">
          <div class="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div class="p-3 rounded-xl bg-sky-50/95 border border-sky-200 shadow-sm">
              <label class="flex justify-between text-xs text-slate-700 font-semibold mb-1"><span>Temperatura Reducida $T/T_c$</span><span id="sim-rg-tr-val" class="font-mono text-sky-700 font-bold">1.05</span></label>
              <input id="sim-rg-tr" type="range" min="0.80" max="1.60" step="0.05" value="1.05" class="w-full accent-sky-600" />
            </div>
            <div class="p-3 rounded-xl bg-sky-50/95 border border-sky-200 shadow-sm">
              <label class="flex justify-between text-xs text-slate-700 font-semibold mb-1"><span>Presión Reducida $p/p_c$</span><span id="sim-rg-pr-val" class="font-mono text-amber-700 font-bold">1.00</span></label>
              <input id="sim-rg-pr" type="range" min="0.1" max="3.0" step="0.1" value="1.0" class="w-full accent-amber-600" />
            </div>
            <div class="p-3 rounded-xl bg-sky-50/95 border border-sky-200 shadow-sm text-xs space-y-1">
              <div class="flex justify-between"><span class="text-slate-600 font-medium">Factor $Z$ (VdW):</span><span id="sim-rg-z" class="font-mono text-emerald-700 font-bold">0.375</span></div>
              <div class="flex justify-between"><span class="text-slate-600 font-medium">Régimen:</span><span id="sim-rg-desc" class="font-bold text-purple-700">Atracción dominante (Z &lt; 1)</span></div>
            </div>
          </div>
          <canvas id="canvas-sim-realgas" width="760" height="270" class="w-full rounded-xl border border-sky-200 bg-sky-50 shadow-inner"></canvas>
        </div>
      `;
      this.realgas.init(document.getElementById('canvas-sim-realgas'));
    } else if (simId === 'phase') {
      containerEl.innerHTML = `
        <div class="space-y-4">
          <div class="grid grid-cols-1 md:grid-cols-4 gap-3">
            <div class="p-3 rounded-xl bg-sky-50/95 border border-sky-200 shadow-sm">
              <label class="flex justify-between text-xs text-slate-700 font-semibold mb-1"><span>Presión $p$</span><span id="sim-ph-p-val" class="font-mono text-sky-700 font-bold">1.0 bar</span></label>
              <input id="sim-ph-p" type="range" min="0.2" max="15.0" step="0.2" value="1.0" class="w-full accent-sky-600" />
            </div>
            <div class="p-3 rounded-xl bg-sky-50/95 border border-sky-200 shadow-sm">
              <label class="flex justify-between text-xs text-slate-700 font-semibold mb-1"><span>Título de vapor $x$</span><span id="sim-ph-x-val" class="font-mono text-amber-700 font-bold">0.50</span></label>
              <input id="sim-ph-x" type="range" min="0" max="1" step="0.02" value="0.50" class="w-full accent-amber-600" />
            </div>
            <div class="p-3 rounded-xl bg-sky-50/95 border border-sky-200 shadow-sm text-xs space-y-1">
              <div class="flex justify-between"><span class="text-slate-600 font-medium">$T_{sat}(p)$:</span><span id="sim-ph-tsat" class="font-mono text-rose-600 font-bold">99.6 °C</span></div>
              <div class="flex justify-between"><span class="text-slate-600 font-medium">Volumen $v$:</span><span id="sim-ph-v" class="font-mono text-emerald-700 font-bold">0.847 m³/kg</span></div>
            </div>
            <div class="p-3 rounded-xl bg-sky-50/95 border border-sky-200 shadow-sm text-xs space-y-1">
              <div class="flex justify-between"><span class="text-slate-600 font-medium">Fracción Líq.:</span><span id="sim-ph-liq" class="font-mono text-blue-700 font-bold">50 %</span></div>
              <div class="flex justify-between"><span class="text-slate-600 font-medium">Fracción Vap.:</span><span id="sim-ph-vap" class="font-mono text-purple-700 font-bold">50 %</span></div>
            </div>
          </div>
          <canvas id="canvas-sim-phase" width="760" height="270" class="w-full rounded-xl border border-sky-200 bg-sky-50 shadow-inner"></canvas>
        </div>
      `;
      this.phase.init(document.getElementById('canvas-sim-phase'));
    }
  },

  // 1. SIMULACIÓN TEMA 1: TIEMPOS DE RELAJACIÓN
  relaxation: {
    logTp: -1,
    wall: 'diatermana',
    tauM: 1e-4, // 0.1 ms
    tauT: 10.0, // 10 s
    init(canvas) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      const tpSlider = document.getElementById('sim-rel-tp');
      const wallSel = document.getElementById('sim-rel-wall');
      if (tpSlider) tpSlider.oninput = (e) => { this.logTp = parseFloat(e.target.value); this.draw(); };
      if (wallSel) wallSel.onchange = (e) => { this.wall = e.target.value; this.draw(); };
      this.draw();
    },
    draw() {
      const { canvas, ctx } = this;
      if (!canvas || !ctx) return;
      const w = canvas.width, h = canvas.height;
      const tp = Math.pow(10, this.logTp);

      const tpValEl = document.getElementById('sim-rel-tp-val');
      if (tpValEl) tpValEl.textContent = tp < 0.01 ? (tp * 1000).toFixed(2) + ' ms' : tp.toFixed(2) + ' s';
      const wallValEl = document.getElementById('sim-rel-wall-val');
      if (wallValEl) wallValEl.textContent = this.wall === 'diatermana' ? 'Diatérmana' : 'Adiabática';

      let regime = '';
      let regimeCol = '#059669';
      if (tp < this.tauM * 5) {
        regime = 'Desequilibrio total (Onda de choque, fuertemente irreversible)';
        regimeCol = '#dc2626';
      } else if (this.wall === 'adiabatica' || tp < this.tauT * 0.3) {
        regime = 'τ_t ≫ t_p ≫ τ_m → ADIABÁTICO (Q = 0) + Eq. Mecánico';
        regimeCol = '#d97706';
      } else {
        regime = 't_p ≫ τ_t ≫ τ_m → ISOTERMO (T = T_ent) + Cuasiestático';
        regimeCol = '#059669';
      }
      const regEl = document.getElementById('sim-rel-regime');
      if (regEl) { regEl.textContent = regime; regEl.style.color = regimeCol; }

      ctx.fillStyle = '#f0f9ff';
      ctx.fillRect(0, 0, w, h);

      // Eje logarítmico de tiempos: -5 a +3
      const padX = 60, yLine = h * 0.48;
      const xMap = (lg) => padX + ((lg + 5) / 8) * (w - 2 * padX);

      // Zonas coloreadas
      ctx.fillStyle = 'rgba(244, 63, 94, 0.12)';
      ctx.fillRect(xMap(-5), 40, xMap(-3.5) - xMap(-5), h - 90);
      ctx.fillStyle = 'rgba(245, 158, 11, 0.12)';
      ctx.fillRect(xMap(-3.5), 40, xMap(0.6) - xMap(-3.5), h - 90);
      ctx.fillStyle = 'rgba(16, 185, 129, 0.12)';
      ctx.fillRect(xMap(0.6), 40, xMap(3) - xMap(0.6), h - 90);

      // Línea base
      ctx.strokeStyle = '#475569';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(padX, yLine);
      ctx.lineTo(w - padX, yLine);
      ctx.stroke();

      // Marcas de escala
      for (let lg = -5; lg <= 3; lg++) {
        const x = xMap(lg);
        ctx.strokeStyle = '#64748b';
        ctx.beginPath(); ctx.moveTo(x, yLine - 6); ctx.lineTo(x, yLine + 6); ctx.stroke();
        ctx.fillStyle = '#475569';
        ctx.font = '11px JetBrains Mono, monospace';
        ctx.fillText(`10^${lg}s`, x - 14, yLine + 24);
      }

      // Marcadores tau_m (-4) y tau_t (+1)
      const drawMarker = (lg, label, color, yOff) => {
        const x = xMap(lg);
        ctx.strokeStyle = color;
        ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.moveTo(x, 45); ctx.lineTo(x, h - 55); ctx.stroke();
        ctx.fillStyle = color;
        ctx.beginPath(); ctx.arc(x, yLine, 6, 0, Math.PI * 2); ctx.fill();
        ctx.font = 'bold 12px Inter, sans-serif';
        ctx.fillText(label, x - 30, yOff);
      };
      drawMarker(-4, 'τ_m (10⁻⁴ s)', '#0369a1', 32);
      drawMarker(1, 'τ_t (10 s)', '#6d28d9', 32);

      // Marcador móvil t_p
      const xTp = xMap(this.logTp);
      ctx.fillStyle = regimeCol;
      ctx.beginPath(); ctx.arc(xTp, yLine, 9, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 2; ctx.stroke();
      ctx.font = 'bold 13px Inter, sans-serif';
      ctx.fillText(`t_p`, xTp - 8, yLine - 16);

      // Etiquetas de zona
      ctx.fillStyle = '#be123c'; ctx.font = 'bold 11px Inter, sans-serif';
      ctx.fillText('Choque / Irrev.', xMap(-4.9), h - 22);
      ctx.fillStyle = '#b45309';
      ctx.fillText('Zona Adiabática (τ_t ≫ t_p ≫ τ_m)', xMap(-2.4), h - 22);
      ctx.fillStyle = '#047857';
      ctx.fillText(this.wall === 'diatermana' ? 'Zona Isoterma (t_p ≫ τ_t)' : 'Adiabática por pared', xMap(0.9), h - 22);
    }
  },

  // 2. CICLOS TERMODINÁMICOS (P-V y T-s)
  cycles: {
    cycleType: 'carnot',
    TH: 1200,
    TC: 300,
    r: 8,
    rp: 6,
    gamma: 1.4,
    R: 287,
    animTime: 0,
    running: false,
    ids: {},

    init(canvas, customIds) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      this.ids = customIds || {
        typeId: 'sim-cycle-type', thId: 'sim-th', thValId: 'sim-th-val',
        tcId: 'sim-tc', tcValId: 'sim-tc-val', rId: 'sim-ratio', rValId: 'sim-ratio-val',
        etaId: 'sim-eta-val', wnetId: 'sim-wnet-val', qinId: 'sim-qin-val'
      };
      this.bindControls();
      if (!this.running) {
        this.running = true;
        this.startLoop();
      }
    },

    bindControls() {
      const typeSelect = document.getElementById(this.ids.typeId);
      if (typeSelect) {
        typeSelect.value = this.cycleType;
        typeSelect.onchange = (e) => { this.cycleType = e.target.value; this.updateDisplay(); };
      }
      const thInput = document.getElementById(this.ids.thId);
      if (thInput) {
        thInput.value = this.TH;
        thInput.oninput = (e) => {
          this.TH = parseFloat(e.target.value);
          const vEl = document.getElementById(this.ids.thValId);
          if (vEl) vEl.textContent = this.TH + ' K';
          this.updateDisplay();
        };
      }
      const tcInput = document.getElementById(this.ids.tcId);
      if (tcInput) {
        tcInput.value = this.TC;
        tcInput.oninput = (e) => {
          this.TC = parseFloat(e.target.value);
          const vEl = document.getElementById(this.ids.tcValId);
          if (vEl) vEl.textContent = this.TC + ' K';
          this.updateDisplay();
        };
      }
      const rInput = document.getElementById(this.ids.rId);
      if (rInput) {
        rInput.value = this.r;
        rInput.oninput = (e) => {
          this.r = parseFloat(e.target.value);
          const vEl = document.getElementById(this.ids.rValId);
          if (vEl) vEl.textContent = this.r;
          this.updateDisplay();
        };
      }
      this.updateDisplay();
    },

    updateDisplay() {
      let eta = 0, wNet = 0, qIn = 0;
      if (this.cycleType === 'carnot') {
        eta = Math.max(0, 1 - (this.TC / this.TH));
        qIn = this.R * this.TH * Math.log(this.r);
        wNet = qIn * eta;
      } else if (this.cycleType === 'brayton') {
        eta = 1 - Math.pow(this.rp, -(this.gamma - 1) / this.gamma);
        const cp = (this.gamma * this.R) / (this.gamma - 1);
        const T2 = this.TC * Math.pow(this.rp, (this.gamma - 1) / this.gamma);
        qIn = cp * Math.max(0, this.TH - T2);
        wNet = qIn * eta;
      } else {
        eta = 1 - Math.pow(this.r, 1 - this.gamma);
        const cv = this.R / (this.gamma - 1);
        const T2 = this.TC * Math.pow(this.r, this.gamma - 1);
        qIn = cv * Math.max(0, this.TH - T2);
        wNet = qIn * eta;
      }
      const elEta = document.getElementById(this.ids.etaId);
      if (elEta) elEta.textContent = (eta * 100).toFixed(1) + ' %';
      const elW = document.getElementById(this.ids.wnetId);
      if (elW) elW.textContent = (wNet / 1000).toFixed(1) + ' kJ/kg';
      const elQ = document.getElementById(this.ids.qinId);
      if (elQ) elQ.textContent = (qIn / 1000).toFixed(1) + ' kJ/kg';
    },

    startLoop() {
      const render = () => {
        this.animTime += 0.02;
        if (this.canvas && document.body.contains(this.canvas)) this.draw();
        requestAnimationFrame(render);
      };
      requestAnimationFrame(render);
    },

    draw() {
      const { canvas, ctx } = this;
      if (!canvas || !ctx) return;
      const w = canvas.width, h = canvas.height;
      ctx.fillStyle = '#f0f9ff';
      ctx.fillRect(0, 0, w, h);
      const midX = w / 2;
      this.drawPV(0, 0, midX, h);
      this.drawTS(midX, 0, midX, h);
      ctx.strokeStyle = '#bae6fd';
      ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(midX, 10); ctx.lineTo(midX, h - 10); ctx.stroke();
    },

    drawPV(x0, y0, pw, ph) {
      const ctx = this.ctx, pad = 42, gw = pw - pad * 2, gh = ph - pad * 2;
      ctx.strokeStyle = '#475569'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(x0 + pad, y0 + pad); ctx.lineTo(x0 + pad, y0 + ph - pad); ctx.lineTo(x0 + pw - pad / 2, y0 + ph - pad); ctx.stroke();
      ctx.fillStyle = '#475569'; ctx.font = '11px Inter, sans-serif';
      ctx.fillText('p [kPa]', x0 + pad + 4, y0 + pad - 8);
      ctx.fillText('v [m³/kg]', x0 + pw - pad - 10, y0 + ph - pad + 22);
      ctx.font = 'bold 12px Inter, sans-serif'; ctx.fillStyle = '#0369a1';
      ctx.fillText(`p-v (${this.cycleType.toUpperCase()})`, x0 + pad + 15, y0 + pad + 12);

      const tScale = Math.min(1, Math.max(0.3, (this.TH - this.TC) / 1400));
      let pts = [];
      if (this.cycleType === 'carnot') {
        pts = [{ v: 0.15, p: 0.3 + 0.55*tScale, name: '1' }, { v: 0.48, p: 0.25 + 0.3*tScale, name: '2' }, { v: 0.85, p: 0.16, name: '3' }, { v: 0.35, p: 0.28, name: '4' }];
      } else if (this.cycleType === 'brayton') {
        pts = [{ v: 0.78, p: 0.15, name: '1' }, { v: 0.35, p: 0.65, name: '2' }, { v: 0.35 + 0.3*tScale, p: 0.65, name: '3' }, { v: 0.88, p: 0.15, name: '4' }];
      } else {
        pts = [{ v: 0.85, p: 0.15, name: '1' }, { v: 0.25, p: 0.48, name: '2' }, { v: 0.25, p: 0.48 + 0.4*tScale, name: '3' }, { v: 0.85, p: 0.30, name: '4' }];
      }
      const mapX = (v) => x0 + pad + v * gw, mapY = (p) => y0 + ph - pad - p * gh;
      ctx.fillStyle = 'rgba(14, 165, 233, 0.18)';
      ctx.beginPath(); ctx.moveTo(mapX(pts[0].v), mapY(pts[0].p));
      for (let i = 1; i < pts.length; i++) ctx.lineTo(mapX(pts[i].v), mapY(pts[i].p));
      ctx.closePath(); ctx.fill();

      ctx.strokeStyle = '#0284c7'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(mapX(pts[0].v), mapY(pts[0].p));
      for (let i = 1; i < pts.length; i++) ctx.lineTo(mapX(pts[i].v), mapY(pts[i].p));
      ctx.closePath(); ctx.stroke();

      pts.forEach((pt) => {
        const px = mapX(pt.v), py = mapY(pt.p);
        ctx.fillStyle = '#0284c7'; ctx.beginPath(); ctx.arc(px, py, 4.5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#0f172a'; ctx.font = 'bold 11px Inter, sans-serif'; ctx.fillText(pt.name, px + 7, py - 5);
      });

      const t = (this.animTime % 4), seg = Math.floor(t), segT = t - seg;
      const pA = pts[seg], pB = pts[(seg + 1) % 4];
      ctx.fillStyle = '#d97706'; ctx.beginPath();
      ctx.arc(mapX(pA.v + (pB.v - pA.v) * segT), mapY(pA.p + (pB.p - pA.p) * segT), 5.5, 0, Math.PI * 2);
      ctx.fill();
    },

    drawTS(x0, y0, pw, ph) {
      const ctx = this.ctx, pad = 42, gw = pw - pad * 2, gh = ph - pad * 2;
      ctx.strokeStyle = '#475569'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(x0 + pad, y0 + pad); ctx.lineTo(x0 + pad, y0 + ph - pad); ctx.lineTo(x0 + pw - pad / 2, y0 + ph - pad); ctx.stroke();
      ctx.fillStyle = '#475569'; ctx.font = '11px Inter, sans-serif';
      ctx.fillText('T [K]', x0 + pad + 4, y0 + pad - 8);
      ctx.fillText('s [kJ/kgK]', x0 + pw - pad - 15, y0 + ph - pad + 22);
      ctx.font = 'bold 12px Inter, sans-serif'; ctx.fillStyle = '#6d28d9';
      ctx.fillText(`T-s (${this.cycleType.toUpperCase()})`, x0 + pad + 15, y0 + pad + 12);

      const tTop = Math.min(0.92, Math.max(0.35, this.TH / 1800));
      const tBot = Math.min(0.4, Math.max(0.12, this.TC / 1800));
      let pts = [];
      if (this.cycleType === 'carnot') {
        pts = [{ s: 0.25, T: tTop, name: '1' }, { s: 0.75, T: tTop, name: '2' }, { s: 0.75, T: tBot, name: '3' }, { s: 0.25, T: tBot, name: '4' }];
      } else if (this.cycleType === 'brayton') {
        pts = [{ s: 0.30, T: tBot, name: '1' }, { s: 0.30, T: tBot + 0.22, name: '2' }, { s: 0.80, T: tTop, name: '3' }, { s: 0.80, T: tBot + 0.28, name: '4' }];
      } else {
        pts = [{ s: 0.25, T: tBot, name: '1' }, { s: 0.25, T: tBot + 0.24, name: '2' }, { s: 0.75, T: tTop, name: '3' }, { s: 0.75, T: tBot + 0.20, name: '4' }];
      }
      const mapX = (s) => x0 + pad + s * gw, mapY = (T) => y0 + ph - pad - T * gh;
      ctx.fillStyle = 'rgba(168, 85, 247, 0.15)';
      ctx.beginPath(); ctx.moveTo(mapX(pts[0].s), mapY(pts[0].T));
      for (let i = 1; i < pts.length; i++) ctx.lineTo(mapX(pts[i].s), mapY(pts[i].T));
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#7c3aed'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(mapX(pts[0].s), mapY(pts[0].T));
      for (let i = 1; i < pts.length; i++) ctx.lineTo(mapX(pts[i].s), mapY(pts[i].T));
      ctx.closePath(); ctx.stroke();

      pts.forEach((pt) => {
        const px = mapX(pt.s), py = mapY(pt.T);
        ctx.fillStyle = '#7c3aed'; ctx.beginPath(); ctx.arc(px, py, 4.5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#0f172a'; ctx.font = 'bold 11px Inter, sans-serif'; ctx.fillText(pt.name, px + 7, py - 5);
      });
    }
  },

  // 3. ÉMBOLO CON MUELLE, TOPES Y FRICCIÓN (TEMA 2)
  piston: {
    heatInput: 300,
    fExt: 0,
    kSpring: 7,
    hasStops: true,
    gasT: 300,
    pistonPos: 0.35,
    pistonVelocity: 0,
    gasP: 135.2,
    pAmb: 100,
    particles: [],
    running: false,
    ids: {},

    init(canvas, customIds) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      this.ids = customIds || {
        heatId: 'sim-piston-heat', heatValId: 'sim-piston-heat-val',
        fextId: 'sim-piston-fext', fextValId: 'sim-piston-fext-val',
        pId: 'piston-metric-p', tId: 'piston-metric-t', posId: 'piston-metric-pos', topeId: 'piston-metric-tope'
      };
      if (this.particles.length === 0) {
        for (let i = 0; i < 40; i++) {
          this.particles.push({ x: 0.1 + Math.random() * 0.25, y: 0.2 + Math.random() * 0.6, vx: (Math.random() - 0.5) * 0.005, vy: (Math.random() - 0.5) * 0.005 });
        }
      }
      this.bindControls();
      if (!this.running) {
        this.running = true;
        this.startLoop();
      }
    },

    bindControls() {
      const heatSlider = document.getElementById(this.ids.heatId);
      if (heatSlider) {
        heatSlider.value = this.heatInput;
        heatSlider.oninput = (e) => {
          this.heatInput = parseFloat(e.target.value);
          const vEl = document.getElementById(this.ids.heatValId);
          if (vEl) vEl.textContent = this.heatInput + ' K';
        };
      }
      const fExtSlider = document.getElementById(this.ids.fextId);
      if (fExtSlider) {
        fExtSlider.value = this.fExt;
        fExtSlider.oninput = (e) => {
          this.fExt = parseFloat(e.target.value);
          const vEl = document.getElementById(this.ids.fextValId);
          if (vEl) vEl.textContent = this.fExt + ' kN';
        };
      }
      const btnApplyAvioneta = document.getElementById('btn-apply-avioneta');
      if (btnApplyAvioneta) {
        btnApplyAvioneta.onclick = () => {
          this.fExt = 12.0;
          const fSlider = document.getElementById(this.ids.fextId);
          if (fSlider) fSlider.value = 12.0;
          const vEl = document.getElementById(this.ids.fextValId);
          if (vEl) vEl.textContent = '12.0 kN (Avioneta 1200 kg)';
        };
      }
      const btnResetPiston = document.getElementById('btn-reset-piston');
      if (btnResetPiston) {
        btnResetPiston.onclick = () => {
          this.heatInput = 300; this.fExt = 0; this.gasT = 300; this.pistonPos = 0.35;
          const heatS = document.getElementById(this.ids.heatId);
          if (heatS) heatS.value = 300;
          const hv = document.getElementById(this.ids.heatValId);
          if (hv) hv.textContent = '300 K';
          const fS = document.getElementById(this.ids.fextId);
          if (fS) fS.value = 0;
          const fv = document.getElementById(this.ids.fextValId);
          if (fv) fv.textContent = '0 kN';
        };
      }
    },

    startLoop() {
      const render = () => {
        if (this.canvas && document.body.contains(this.canvas)) {
          this.updatePhysics();
          this.draw();
        }
        requestAnimationFrame(render);
      };
      requestAnimationFrame(render);
    },

    updatePhysics() {
      this.gasT += (this.heatInput - this.gasT) * 0.03;
      const minPos = 0.15, maxStopPos = 0.65;
      const currentPos = Math.max(minPos, Math.min(0.85, this.pistonPos));
      this.gasP = (135.2 * (this.gasT / 300) * (0.35 / currentPos));
      const springForce = this.kSpring * (this.pistonPos - 0.35) * 10;
      const netForce = (this.gasP - this.pAmb) * 0.1 - (this.fExt * 0.5) - springForce;
      this.pistonVelocity += netForce * 0.001;
      this.pistonVelocity *= 0.88;
      this.pistonPos += this.pistonVelocity;
      if (this.hasStops && this.pistonPos > maxStopPos) { this.pistonPos = maxStopPos; this.pistonVelocity = 0; }
      if (this.pistonPos < minPos) { this.pistonPos = minPos; this.pistonVelocity = 0; }

      const speed = Math.sqrt(this.gasT / 300);
      this.particles.forEach((p) => {
        p.x += p.vx * speed; p.y += p.vy * speed;
        if (p.x < 0.05) { p.x = 0.05; p.vx *= -1; }
        if (p.x > this.pistonPos - 0.02) { p.x = this.pistonPos - 0.02; p.vx *= -1; }
        if (p.y < 0.25) { p.y = 0.25; p.vy *= -1; }
        if (p.y > 0.75) { p.y = 0.75; p.vy *= -1; }
      });

      const elP = document.getElementById(this.ids.pId); if (elP) elP.textContent = this.gasP.toFixed(1) + ' kPa';
      const elT = document.getElementById(this.ids.tId); if (elT) elT.textContent = this.gasT.toFixed(1) + ' K';
      const elPos = document.getElementById(this.ids.posId); if (elPos) elPos.textContent = ((this.pistonPos - 0.35) * 100).toFixed(1) + ' cm';
      const elTope = document.getElementById(this.ids.topeId);
      if (elTope) {
        elTope.textContent = (this.pistonPos >= maxStopPos - 0.005) ? 'EN TOPE RÍGIDO' : 'LIBRE';
        elTope.className = (this.pistonPos >= maxStopPos - 0.005) ? 'text-amber-700 font-bold' : 'text-emerald-700 font-bold';
      }
    },

    draw() {
      const { canvas, ctx } = this;
      if (!canvas || !ctx) return;
      const w = canvas.width, h = canvas.height;
      ctx.fillStyle = '#e0f2fe'; ctx.fillRect(0, 0, w, h);
      const cylX = w * 0.08, cylY = h * 0.22, cylW = w * 0.84, cylH = h * 0.56;
      ctx.fillStyle = '#cbd5e1'; ctx.fillRect(cylX - 14, cylY - 14, cylW + 28, cylH + 28);
      ctx.fillStyle = '#f8fafc'; ctx.fillRect(cylX, cylY, cylW, cylH);

      ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 1.5;
      for (let ix = cylX - 10; ix < cylX + cylW + 15; ix += 18) {
        ctx.beginPath(); ctx.moveTo(ix, cylY - 14); ctx.lineTo(ix + 12, cylY); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(ix, cylY + cylH); ctx.lineTo(ix + 12, cylY + cylH + 14); ctx.stroke();
      }

      const tNorm = Math.min(1, Math.max(0, (this.gasT - 250) / 450));
      const rCol = Math.floor(40 + tNorm * 215), bCol = Math.floor(220 - tNorm * 180);
      ctx.fillStyle = `rgba(${rCol}, 70, ${bCol}, 0.25)`;
      const pX = cylX + this.pistonPos * cylW;
      ctx.fillRect(cylX, cylY, pX - cylX, cylH);

      ctx.fillStyle = `rgb(${rCol}, 140, ${bCol})`;
      this.particles.forEach((p) => {
        const px = cylX + p.x * cylW, py = cylY + (p.y - 0.2) * cylH;
        if (px < pX - 6) { ctx.beginPath(); ctx.arc(px, py, 2.5, 0, Math.PI * 2); ctx.fill(); }
      });

      const pistonThick = 24;
      ctx.fillStyle = '#64748b'; ctx.fillRect(pX - pistonThick / 2, cylY, pistonThick, cylH);
      ctx.strokeStyle = '#0284c7'; ctx.lineWidth = 2; ctx.strokeRect(pX - pistonThick / 2, cylY, pistonThick, cylH);
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(pX - pistonThick / 2, cylY - 3, pistonThick, 6);
      ctx.fillRect(pX - pistonThick / 2, cylY + cylH - 3, pistonThick, 6);

      ctx.fillStyle = '#475569'; ctx.fillRect(pX + pistonThick / 2, cylY + cylH / 2 - 8, cylW * 0.4, 16);
      const springStartX = pX + pistonThick / 2, springEndX = cylX + cylW * 0.78, springY = cylY + cylH / 2, coils = 12, springLen = springEndX - springStartX;
      ctx.strokeStyle = '#0284c7'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(springStartX, springY);
      for (let c = 0; c <= coils; c++) ctx.lineTo(springStartX + (c / coils) * springLen, springY + (c % 2 === 0 ? -14 : 14));
      ctx.lineTo(springEndX, springY); ctx.stroke();

      const stopX = cylX + 0.65 * cylW;
      ctx.fillStyle = '#f59e0b'; ctx.fillRect(stopX, cylY, 12, 26); ctx.fillRect(stopX, cylY + cylH - 26, 12, 26);
      ctx.fillStyle = '#0f172a'; ctx.font = 'bold 10px Inter, sans-serif'; ctx.fillText('TOPE', stopX - 4, cylY + 38);

      if (this.fExt > 0) {
        ctx.strokeStyle = '#ef4444'; ctx.fillStyle = '#ef4444'; ctx.lineWidth = 4;
        const arrowX = pX + pistonThick / 2 + 70;
        ctx.beginPath(); ctx.moveTo(arrowX, springY - 35); ctx.lineTo(pX + pistonThick / 2 + 5, springY - 35); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(pX + pistonThick / 2 + 5, springY - 35); ctx.lineTo(pX + pistonThick / 2 + 18, springY - 42); ctx.lineTo(pX + pistonThick / 2 + 18, springY - 28); ctx.closePath(); ctx.fill();
        ctx.font = 'bold 12px Inter, sans-serif'; ctx.fillText(`F_ext = ${this.fExt.toFixed(1)} kN`, arrowX - 60, springY - 48);
      }
      if (this.heatInput > 300) {
        ctx.fillStyle = '#c2410c'; ctx.font = 'bold 12px Inter, sans-serif'; ctx.fillText('🔥 Fuente Térmica Q_in', cylX + 25, cylY + cylH + 26);
      }
    }
  },

  // 4. TURBOMAQUINARIA (TEMA 4)
  turbomachinery: {
    rp: 5.0, etaC: 0.85, etaT: 0.90, T1: 290, T3: 1300, mDot: 15.0, gamma: 1.4, cp: 1005, ids: {},
    init(canvas, customIds) {
      this.canvas = canvas; this.ctx = canvas.getContext('2d');
      this.ids = customIds || {
        rpId: 'sim-turbo-rp', rpValId: 'sim-turbo-rp-val',
        etacId: 'sim-turbo-etac', etacValId: 'sim-turbo-etac-val',
        etatId: 'sim-turbo-etat', etatValId: 'sim-turbo-etat-val',
        wcId: 'turbo-metric-wc', wtId: 'turbo-metric-wt', wnetId: 'turbo-metric-wnet', etaId: 'turbo-metric-eta'
      };
      this.bindControls();
      this.draw();
    },
    bindControls() {
      const rpInput = document.getElementById(this.ids.rpId);
      if (rpInput) rpInput.oninput = (e) => { this.rp = parseFloat(e.target.value); document.getElementById(this.ids.rpValId).textContent = this.rp; this.draw(); };
      const etaCInput = document.getElementById(this.ids.etacId);
      if (etaCInput) etaCInput.oninput = (e) => { this.etaC = parseFloat(e.target.value); document.getElementById(this.ids.etacValId).textContent = (this.etaC * 100).toFixed(0) + ' %'; this.draw(); };
      const etaTInput = document.getElementById(this.ids.etatId);
      if (etaTInput) etaTInput.oninput = (e) => { this.etaT = parseFloat(e.target.value); document.getElementById(this.ids.etatValId).textContent = (this.etaT * 100).toFixed(0) + ' %'; this.draw(); };
    },
    draw() {
      const { canvas, ctx } = this;
      if (!canvas || !ctx) return;
      const w = canvas.width, h = canvas.height;
      const k = (this.gamma - 1) / this.gamma;
      const T2s = this.T1 * Math.pow(this.rp, k), T2 = this.T1 + (T2s - this.T1) / this.etaC;
      const wComp = this.mDot * this.cp * (T2 - this.T1);
      const T4s = this.T3 * Math.pow(this.rp, -k), T4 = this.T3 - this.etaT * (this.T3 - T4s);
      const wTurb = this.mDot * this.cp * (this.T3 - T4);
      const wNet = wTurb - wComp, qComb = this.mDot * this.cp * (this.T3 - T2), etaGlobal = wNet / qComb;

      const elWc = document.getElementById(this.ids.wcId); if (elWc) elWc.textContent = (wComp / 1e6).toFixed(2) + ' MW';
      const elWt = document.getElementById(this.ids.wtId); if (elWt) elWt.textContent = (wTurb / 1e6).toFixed(2) + ' MW';
      const elWnet = document.getElementById(this.ids.wnetId); if (elWnet) elWnet.textContent = (wNet / 1e6).toFixed(2) + ' MW';
      const elEta = document.getElementById(this.ids.etaId); if (elEta) elEta.textContent = (etaGlobal * 100).toFixed(1) + ' %';

      ctx.fillStyle = '#f0f9ff'; ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#475569'; ctx.fillRect(w * 0.25, h * 0.48, w * 0.45, 12);

      ctx.fillStyle = '#0284c7'; ctx.beginPath(); ctx.moveTo(w*0.20, h*0.30); ctx.lineTo(w*0.30, h*0.38); ctx.lineTo(w*0.30, h*0.62); ctx.lineTo(w*0.20, h*0.70); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#ffffff'; ctx.font = 'bold 12px Inter, sans-serif'; ctx.fillText('C1', w * 0.23, h * 0.52);
      ctx.fillStyle = '#ea580c'; ctx.fillRect(w * 0.38, h * 0.22, w * 0.16, h * 0.20);
      ctx.fillStyle = '#ffffff'; ctx.fillText('Cámara CC', w * 0.41, h * 0.34);
      ctx.fillStyle = '#9333ea'; ctx.beginPath(); ctx.moveTo(w*0.60, h*0.38); ctx.lineTo(w*0.72, h*0.28); ctx.lineTo(w*0.72, h*0.72); ctx.lineTo(w*0.60, h*0.62); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#ffffff'; ctx.fillText('Turbina T', w * 0.62, h * 0.52);
      ctx.fillStyle = '#10b981'; ctx.beginPath(); ctx.moveTo(w*0.78, h*0.40); ctx.lineTo(w*0.90, h*0.45); ctx.lineTo(w*0.90, h*0.55); ctx.lineTo(w*0.78, h*0.60); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#ffffff'; ctx.fillText('Tobera', w * 0.81, h * 0.52);

      ctx.strokeStyle = '#0284c7'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(w * 0.10, h * 0.50); ctx.lineTo(w * 0.19, h * 0.50); ctx.stroke();
      ctx.fillStyle = '#0369a1'; ctx.font = 'bold 11px Inter, sans-serif'; ctx.fillText(`T1=290 K`, w * 0.08, h * 0.43);
      ctx.fillStyle = '#1d4ed8'; ctx.fillText(`T2=${T2.toFixed(0)} K`, w * 0.31, h * 0.48);
      ctx.fillStyle = '#c2410c'; ctx.fillText(`T3=1300 K`, w * 0.54, h * 0.28);
      ctx.fillStyle = '#6d28d9'; ctx.fillText(`T4=${T4.toFixed(0)} K`, w * 0.72, h * 0.42);
      ctx.strokeStyle = '#ea580c'; ctx.beginPath(); ctx.moveTo(w * 0.30, h * 0.40); ctx.lineTo(w * 0.38, h * 0.32); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(w * 0.54, h * 0.32); ctx.lineTo(w * 0.60, h * 0.40); ctx.stroke();
      ctx.strokeStyle = '#10b981'; ctx.beginPath(); ctx.moveTo(w * 0.72, h * 0.50); ctx.lineTo(w * 0.78, h * 0.50); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(w * 0.90, h * 0.50); ctx.lineTo(w * 0.96, h * 0.50); ctx.stroke();
    }
  },

  // 5. GASES REALES: VAN DER WAALS vs GAS IDEAL (TEMA 5)
  realgas: {
    Tr: 1.05,
    Pr: 1.0,
    init(canvas) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      const trEl = document.getElementById('sim-rg-tr');
      const prEl = document.getElementById('sim-rg-pr');
      if (trEl) trEl.oninput = (e) => { this.Tr = parseFloat(e.target.value); document.getElementById('sim-rg-tr-val').textContent = this.Tr.toFixed(2); this.draw(); };
      if (prEl) prEl.oninput = (e) => { this.Pr = parseFloat(e.target.value); document.getElementById('sim-rg-pr-val').textContent = this.Pr.toFixed(2); this.draw(); };
      this.draw();
    },
    draw() {
      const { canvas, ctx } = this;
      if (!canvas || !ctx) return;
      const w = canvas.width, h = canvas.height;
      ctx.fillStyle = '#f0f9ff'; ctx.fillRect(0, 0, w, h);

      // En variables reducidas VdW: Pr = 8*Tr/(3*vr - 1) - 3/vr^2
      const pad = 45, gw = w - pad * 2, gh = h - pad * 2;
      ctx.strokeStyle = '#475569'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(pad, pad); ctx.lineTo(pad, h - pad); ctx.lineTo(w - pad, h - pad); ctx.stroke();
      ctx.fillStyle = '#475569'; ctx.font = '11px Inter, sans-serif';
      ctx.fillText('p_r = p/p_c', pad + 6, pad - 8);
      ctx.fillText('v_r = v/v_c', w - pad - 45, h - pad + 20);

      const mapX = (vr) => pad + ((vr - 0.4) / 3.6) * gw;
      const mapY = (pr) => h - pad - (pr / 3.5) * gh;

      // Recortar curvas dentro del área de ejes
      ctx.save();
      ctx.beginPath();
      ctx.rect(pad, pad, gw, gh);
      ctx.clip();

      // Línea horizontal Pr seleccionada
      ctx.strokeStyle = 'rgba(217, 119, 6, 0.55)'; ctx.setLineDash([5, 4]);
      ctx.beginPath(); ctx.moveTo(pad, mapY(this.Pr)); ctx.lineTo(w - pad, mapY(this.Pr)); ctx.stroke();
      ctx.setLineDash([]);

      // Curva Gas Ideal: Pr = 8*Tr/(3*vr)
      ctx.strokeStyle = '#0284c7'; ctx.lineWidth = 2; ctx.setLineDash([6, 4]);
      ctx.beginPath();
      for (let i = 0; i <= 100; i++) {
        const vr = 0.50 + (i / 100) * 3.50;
        const prIdeal = (8 * this.Tr) / (3 * vr);
        if (i === 0) ctx.moveTo(mapX(vr), mapY(prIdeal));
        else ctx.lineTo(mapX(vr), mapY(prIdeal));
      }
      ctx.stroke(); ctx.setLineDash([]);

      // Curva Van der Waals
      ctx.strokeStyle = '#7c3aed'; ctx.lineWidth = 3;
      ctx.beginPath();
      let bestVr = 1.0, bestDiff = 1e9;
      for (let i = 0; i <= 150; i++) {
        const vr = 0.44 + (i / 150) * 3.56;
        const prVdW = (8 * this.Tr) / (3 * vr - 1) - 3 / (vr * vr);
        if (Math.abs(prVdW - this.Pr) < bestDiff && vr > 0.48) {
          bestDiff = Math.abs(prVdW - this.Pr);
          bestVr = vr;
        }
        if (i === 0) ctx.moveTo(mapX(vr), mapY(prVdW));
        else ctx.lineTo(mapX(vr), mapY(prVdW));
      }
      ctx.stroke();
      ctx.restore();

      // Z = (3/8)*(Pr*vr / Tr)
      const Z = (3 / 8) * (this.Pr * bestVr) / this.Tr;
      const zEl = document.getElementById('sim-rg-z'); if (zEl) zEl.textContent = Z.toFixed(3);
      const descEl = document.getElementById('sim-rg-desc');
      if (descEl) {
        if (Z < 0.96) { descEl.textContent = 'Atracción dominante (Z < 1)'; descEl.style.color = '#7c3aed'; }
        else if (Z > 1.04) { descEl.textContent = 'Covolumen repulsivo (Z > 1)'; descEl.style.color = '#b45309'; }
        else { descEl.textContent = 'Cercano a Gas Ideal (Z ≈ 1)'; descEl.style.color = '#059669'; }
      }

      // Leyenda
      ctx.fillStyle = '#0284c7'; ctx.font = 'bold 12px Inter, sans-serif'; ctx.fillText('--- Gas Ideal (Z=1)', w - 210, pad + 15);
      ctx.fillStyle = '#7c3aed'; ctx.fillText('— Van der Waals', w - 210, pad + 34);
    }
  },

  // 6. TRANSICIONES DE FASE Y CAMPANA DE SATURACIÓN (TEMA 6)
  phase: {
    pBar: 1.0,
    xTitle: 0.50,
    init(canvas) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      const pEl = document.getElementById('sim-ph-p');
      const xEl = document.getElementById('sim-ph-x');
      if (pEl) pEl.oninput = (e) => { this.pBar = parseFloat(e.target.value); document.getElementById('sim-ph-p-val').textContent = this.pBar.toFixed(1) + ' bar'; this.draw(); };
      if (xEl) xEl.oninput = (e) => { this.xTitle = parseFloat(e.target.value); document.getElementById('sim-ph-x-val').textContent = this.xTitle.toFixed(2); this.draw(); };
      this.draw();
    },
    draw() {
      const { canvas, ctx } = this;
      if (!canvas || !ctx) return;
      const w = canvas.width, h = canvas.height;
      ctx.fillStyle = '#f0f9ff'; ctx.fillRect(0, 0, w, h);

      // Aproximación realista para agua saturada entre 0.2 y 15 bar
      const tSatC = 100 * Math.pow(this.pBar, 0.235);
      const vL = 0.00104;
      const vV = 1.694 / Math.pow(this.pBar, 0.94);
      const vMix = vL + this.xTitle * (vV - vL);

      const tEl = document.getElementById('sim-ph-tsat'); if (tEl) tEl.textContent = tSatC.toFixed(1) + ' °C';
      const vEl = document.getElementById('sim-ph-v'); if (vEl) vEl.textContent = vMix.toFixed(3) + ' m³/kg';
      const lEl = document.getElementById('sim-ph-liq'); if (lEl) lEl.textContent = ((1 - this.xTitle) * 100).toFixed(0) + ' %';
      const vpEl = document.getElementById('sim-ph-vap'); if (vpEl) vpEl.textContent = (this.xTitle * 100).toFixed(0) + ' %';

      const pad = 45, gw = w - pad * 2, gh = h - pad * 2;
      ctx.strokeStyle = '#475569'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(pad, pad); ctx.lineTo(pad, h - pad); ctx.lineTo(w - pad, h - pad); ctx.stroke();
      ctx.fillStyle = '#475569'; ctx.font = '11px Inter, sans-serif';
      ctx.fillText('T [°C]', pad + 6, pad - 8);
      ctx.fillText('s o log(v) [Estado Bifásico]', w - pad - 140, h - pad + 20);

      // Campana de saturación en coordenadas normalizadas (0..1)
      const mapX = (u) => pad + u * gw;
      const mapY = (Tnorm) => h - pad - Tnorm * gh;

      ctx.fillStyle = 'rgba(14, 165, 233, 0.14)';
      ctx.beginPath();
      ctx.moveTo(mapX(0.12), mapY(0.1));
      ctx.bezierCurveTo(mapX(0.25), mapY(0.75), mapX(0.42), mapY(0.92), mapX(0.48), mapY(0.92));
      ctx.bezierCurveTo(mapX(0.55), mapY(0.92), mapX(0.75), mapY(0.70), mapX(0.88), mapY(0.1));
      ctx.closePath(); ctx.fill();

      ctx.strokeStyle = '#0284c7'; ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(mapX(0.12), mapY(0.1));
      ctx.bezierCurveTo(mapX(0.25), mapY(0.75), mapX(0.42), mapY(0.92), mapX(0.48), mapY(0.92));
      ctx.bezierCurveTo(mapX(0.55), mapY(0.92), mapX(0.75), mapY(0.70), mapX(0.88), mapY(0.1));
      ctx.stroke();

      // Punto crítico
      ctx.fillStyle = '#f43f5e'; ctx.beginPath(); ctx.arc(mapX(0.48), mapY(0.92), 5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#be123c'; ctx.font = 'bold 11px Inter, sans-serif'; ctx.fillText('Punto Crítico (x indet.)', mapX(0.49), mapY(0.92) - 8);

      // Isóbara actual dentro de la campana
      const Tnorm = Math.min(0.82, Math.max(0.15, (tSatC - 40) / 200));
      const uLeft = 0.12 + 0.36 * Math.pow(Tnorm / 0.92, 1.3);
      const uRight = 0.88 - 0.40 * Math.pow(Tnorm / 0.92, 1.3);
      const uCurrent = uLeft + this.xTitle * (uRight - uLeft);

      // Línea horizontal de cambio de fase
      ctx.strokeStyle = '#d97706'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(mapX(uLeft), mapY(Tnorm)); ctx.lineTo(mapX(uRight), mapY(Tnorm)); ctx.stroke();

      // Puntos x=0, x=1 y x actual
      ctx.fillStyle = '#3b82f6'; ctx.beginPath(); ctx.arc(mapX(uLeft), mapY(Tnorm), 5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#a855f7'; ctx.beginPath(); ctx.arc(mapX(uRight), mapY(Tnorm), 5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#d97706'; ctx.beginPath(); ctx.arc(mapX(uCurrent), mapY(Tnorm), 7, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 1.5; ctx.stroke();

      ctx.fillStyle = '#0f172a'; ctx.font = 'bold 11px Inter, sans-serif';
      ctx.fillText(`x=${this.xTitle.toFixed(2)}`, mapX(uCurrent) - 16, mapY(Tnorm) - 12);
    }
  }
};
