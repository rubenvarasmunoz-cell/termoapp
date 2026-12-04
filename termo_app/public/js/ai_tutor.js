// ============================================================
// TUTOR IA DE TERMODINÁMICA (RAG SOBRE DOCUMENTOS + MULTIMODAL)
// Lee los apuntes (termo2017.pdf), tests y exámenes de la carpeta,
// y soporta subida de capturas/imágenes + Gemini API o Netlify Proxy
// ============================================================

window.AITutor = {
  apiKey: '',
  chatHistory: [],
  currentImageBase64: null,
  currentImageMime: null,
  knowledgeBase: [],
  testQuestions: [],
  examsBank: [],
  docsLoaded: false,

  systemInstruction: `Eres "TermoBot ETSIAE", un tutor experto de Inteligencia Artificial para la asignatura de Termodinámica del 2º Grado en Ingeniería Aeroespacial de la ETSIAE (UPM).
Se te proporcionarán extractos reales de los apuntes oficiales (termo2017.pdf), de las hojas de test (TEST-T1, TEST-T3, TEST-T4, teoria_termo.pdf) y de los exámenes de la carpeta del curso.
Cuando el alumno te haga preguntas o suba una captura de un ejercicio o enunciado:
1. Cita y apóyate en los extractos de los documentos del curso cuando sean relevantes (indicando Tema, Sección y página de termo2017.pdf si aplica).
2. Identifica claramente el tipo de sistema (Cerrado vs Abierto/Volumen de Control).
3. Enuncia las hipótesis aplicables (régimen permanente, gas perfecto/real, paredes adiabáticas, fricción, tiempos de relajación).
4. Escribe las ecuaciones de balance paso a paso en español con notación LaTeX ($...$ y $$...$$).`,

  async init() {
    this.apiKey = localStorage.getItem('termo_gemini_api_key') || '';
    this.bindEvents();
    this.renderWelcome();
    await this.loadCourseDocuments();
  },

  async loadCourseDocuments() {
    try {
      const [kbRes, testRes, examRes] = await Promise.all([
        fetch('data/knowledge_base.json?v=20261204f'),
        fetch('data/test_questions.json?v=20261204f'),
        fetch('data/exams_bank.json?v=20261204f')
      ]);
      if (kbRes.ok) this.knowledgeBase = await kbRes.json();
      if (testRes.ok) this.testQuestions = await testRes.json();
      if (examRes.ok) this.examsBank = await examRes.json();
      this.docsLoaded = true;
      const badge = document.getElementById('ai-docs-status');
      if (badge) {
        badge.textContent = `📚 ${this.knowledgeBase.length} pág. apuntes + ${this.testQuestions.length} tests + ${this.examsBank.length} exámenes indexados`;
      }
    } catch (e) {
      console.warn('No se pudieron cargar todos los documentos RAG:', e);
    }
  },

  retrieveRelevantDocs(query, topK = 4) {
    if (!query || !this.docsLoaded) return [];
    const stopWords = new Set(['como', 'para', 'sobre', 'entre', 'cual', 'donde', 'cuando', 'porque', 'tiene', 'puedo', 'quiero', 'hacer', 'este', 'esta', 'unos', 'unas', 'que', 'del', 'los', 'las', 'por', 'con', 'una', 'uno', 'son']);
    const tokens = query
      .toLowerCase()
      .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .split(/[^a-z0-9]+/)
      .filter((w) => w.length >= 3 && !stopWords.has(w));

    if (tokens.length === 0) return [];

    const scored = [];

    this.knowledgeBase.forEach((chunk) => {
      const normText = (chunk.section + ' ' + chunk.text)
        .toLowerCase()
        .normalize('NFD').replace(/[\u0300-\u036f]/g, '');
      let score = 0;
      tokens.forEach((tok) => {
        if (normText.includes(tok)) {
          score += chunk.section.toLowerCase().includes(tok) ? 3 : 1;
        }
      });
      if (score > 0) {
        scored.push({
          score,
          ref: `termo2017.pdf (Tema ${chunk.tema}, ${chunk.section}, pág. ${chunk.page})`,
          snippet: chunk.text.slice(0, 600)
        });
      }
    });

    this.examsBank.forEach((ex) => {
      const normEx = (ex.title + ' ' + ex.enunciado)
        .toLowerCase()
        .normalize('NFD').replace(/[\u0300-\u036f]/g, '');
      let score = 0;
      tokens.forEach((tok) => {
        if (normEx.includes(tok)) score += 2;
      });
      if (score > 0) {
        const aps = ex.apartados.map((a) => `${a.num}) ${a.titulo}: ${a.solucion} ${a.unidad}`).join(' | ');
        scored.push({
          score: score + 1,
          ref: `Examen Oficial: ${ex.title}`,
          snippet: `${ex.enunciado} Apartados: ${aps}`
        });
      }
    });

    this.testQuestions.forEach((tq) => {
      const normTq = (tq.question + ' ' + tq.explanation)
        .toLowerCase()
        .normalize('NFD').replace(/[\u0300-\u036f]/g, '');
      let score = 0;
      tokens.forEach((tok) => {
        if (normTq.includes(tok)) score += 1.5;
      });
      if (score > 1) {
        scored.push({
          score,
          ref: `${tq.source} (${tq.syllabusReference})`,
          snippet: `Pregunta: ${tq.question} | Explicación: ${tq.explanation}`
        });
      }
    });

    scored.sort((a, b) => b.score - a.score);
    return scored.slice(0, topK);
  },

  bindEvents() {
    const input = document.getElementById('ai-chat-input');
    const sendBtn = document.getElementById('ai-send-btn');
    const fileInput = document.getElementById('ai-file-input');
    const removeImgBtn = document.getElementById('ai-remove-image-btn');

    if (sendBtn) sendBtn.onclick = () => this.sendMessage();

    if (input) {
      input.onkeydown = (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
          e.preventDefault();
          this.sendMessage();
        }
      };

      input.onpaste = (e) => {
        const items = (e.clipboardData || e.originalEvent.clipboardData).items;
        for (let item of items) {
          if (item.kind === 'file' && item.type.startsWith('image/')) {
            const file = item.getAsFile();
            this.handleImageFile(file);
          }
        }
      };
    }

    if (fileInput) {
      fileInput.onchange = (e) => {
        const file = e.target.files[0];
        if (file) this.handleImageFile(file);
      };
    }

    if (removeImgBtn) removeImgBtn.onclick = () => this.clearImage();

    const saveKeyBtn = document.getElementById('btn-save-api-key');
    if (saveKeyBtn) {
      saveKeyBtn.onclick = () => {
        const keyInput = document.getElementById('input-gemini-key');
        if (keyInput) {
          this.apiKey = keyInput.value.trim();
          localStorage.setItem('termo_gemini_api_key', this.apiKey);
          const msg = this.apiKey
            ? '✅ Clave de Gemini API guardada en tu navegador.'
            : 'ℹ️ Clave borrada. Se usará Netlify Proxy (si está configurado) o el buscador local de apuntes.';
          this.appendMessage('bot', msg);
        }
      };
    }

    const keyInput = document.getElementById('input-gemini-key');
    if (keyInput && this.apiKey) keyInput.value = this.apiKey;
  },

  handleImageFile(file) {
    if (!file) return;
    this.currentImageMime = file.type;
    const reader = new FileReader();
    reader.onload = (e) => {
      const dataUrl = e.target.result;
      this.currentImageBase64 = dataUrl.split(',')[1];
      const previewCont = document.getElementById('ai-image-preview-container');
      const previewImg = document.getElementById('ai-image-preview');
      if (previewCont && previewImg) {
        previewImg.src = dataUrl;
        previewCont.classList.remove('hidden');
      }
    };
    reader.readAsDataURL(file);
  },

  clearImage() {
    this.currentImageBase64 = null;
    this.currentImageMime = null;
    const previewCont = document.getElementById('ai-image-preview-container');
    const fileInput = document.getElementById('ai-file-input');
    if (previewCont) previewCont.classList.add('hidden');
    if (fileInput) fileInput.value = '';
  },

  renderWelcome() {
    const chatContainer = document.getElementById('ai-messages-container');
    if (!chatContainer) return;

    chatContainer.innerHTML = `
      <div class="flex items-start gap-3 p-4 rounded-2xl bg-sky-50/95 border border-sky-200 mb-4 animate-fade-in">
        <div class="w-8 h-8 rounded-full bg-sky-600 flex items-center justify-center text-white shrink-0 font-bold text-sm shadow">
          🤖
        </div>
        <div class="flex-1 text-sm text-slate-700 leading-relaxed space-y-2">
          <p class="font-bold text-sky-900">¡Hola! Soy TermoBot ETSIAE, conectado a los documentos del curso.</p>
          <p>
            Puedo consultar automáticamente los apuntes de <code class="px-1.5 py-0.5 bg-sky-100 text-sky-900 rounded text-xs">termo2017.pdf</code>, los tests y los exámenes resueltos, y <strong class="text-sky-950">analizar capturas de pantalla</strong> que subas o pegues con <code class="px-1.5 py-0.5 bg-sky-100 text-sky-900 rounded text-xs">Ctrl+V</code>.
          </p>
          <div id="ai-docs-status" class="text-[11px] font-mono text-emerald-700 font-semibold">Cargando índice de documentos...</div>
          <div class="pt-2 flex flex-wrap gap-2">
            <button onclick="AITutor.askPrompt('¿Cómo se deduce la ecuación de la energía interna y el trabajo con fricción en un émbolo?')" class="text-xs px-3 py-1.5 rounded-lg bg-white hover:bg-sky-100 text-sky-800 font-medium border border-sky-300 transition shadow-sm">
              💬 Ecuación energía interna y émbolo
            </button>
            <button onclick="AITutor.askPrompt('Explícame el teorema de Clausius y la desigualdad de entropía en los apuntes')" class="text-xs px-3 py-1.5 rounded-lg bg-white hover:bg-sky-100 text-sky-800 font-medium border border-sky-300 transition shadow-sm">
              💬 Teorema de Clausius y entropía
            </button>
            <button onclick="AITutor.askPrompt('¿Qué dice el temario sobre Redlich-Kwong, Van der Waals y relaciones de Maxwell?')" class="text-xs px-3 py-1.5 rounded-lg bg-white hover:bg-sky-100 text-sky-800 font-medium border border-sky-300 transition shadow-sm">
              💬 Gases reales y Maxwell
            </button>
          </div>
        </div>
      </div>
    `;
  },

  askPrompt(text) {
    const input = document.getElementById('ai-chat-input');
    if (input) {
      input.value = text;
      this.sendMessage();
    }
  },

  async sendMessage() {
    const input = document.getElementById('ai-chat-input');
    if (!input) return;
    const userText = input.value.trim();
    const hasImage = !!this.currentImageBase64;
    if (!userText && !hasImage) return;

    this.appendMessage(
      'user',
      userText || '(Captura adjuntada para análisis)',
      this.currentImageBase64 ? `data:${this.currentImageMime};base64,${this.currentImageBase64}` : null
    );
    input.value = '';

    const pendingImgBase64 = this.currentImageBase64;
    const pendingImgMime = this.currentImageMime;
    this.clearImage();

    const loadingId = 'ai-msg-loading-' + Date.now();
    this.appendLoading(loadingId);

    const retrievedDocs = this.retrieveRelevantDocs(userText, 4);

    try {
      let botResponse = '';
      if (this.apiKey) {
        botResponse = await this.callGeminiDirect(userText, pendingImgBase64, pendingImgMime, retrievedDocs);
      } else {
        const netlifyReply = await this.tryNetlifyProxy(userText, pendingImgBase64, pendingImgMime, retrievedDocs);
        if (netlifyReply) {
          botResponse = netlifyReply;
        } else {
          botResponse = await this.fallbackLocalRAG(userText, hasImage, retrievedDocs);
        }
      }
      this.removeLoading(loadingId);
      this.appendMessage('bot', botResponse);
    } catch (err) {
      this.removeLoading(loadingId);
      this.appendMessage('bot', `⚠️ Error al conectar con el modelo de IA: ${err.message}.`);
    }
  },

  async askQuery(userText, imgBase64 = null, imgMime = null) {
    const retrievedDocs = this.retrieveRelevantDocs(userText || '', 4);
    try {
      if (this.apiKey) {
        return await this.callGeminiDirect(userText, imgBase64, imgMime, retrievedDocs);
      }
      const netlifyReply = await this.tryNetlifyProxy(userText, imgBase64, imgMime, retrievedDocs);
      if (netlifyReply) return netlifyReply;
      return await this.fallbackLocalRAG(userText, !!imgBase64, retrievedDocs);
    } catch (err) {
      return `⚠️ Error al conectar con el modelo de IA: ${err.message}.`;
    }
  },

  buildPayload(userText, imgBase64, imgMime, retrievedDocs) {
    const parts = [];
    if (imgBase64 && imgMime) {
      parts.push({ inlineData: { mimeType: imgMime, data: imgBase64 } });
    }
    let contextBlock = '';
    if (retrievedDocs.length > 0) {
      contextBlock = '\n\n[EXTRACTOS RELEVANTES DE LOS DOCUMENTOS DEL CURSO]:\n' +
        retrievedDocs.map((d, i) => `(${i + 1}) [${d.ref}]: ${d.snippet}`).join('\n');
    }
    const promptText = (userText || 'Analiza esta captura del ejercicio de termodinámica y resuélvelo paso a paso.') + contextBlock;
    parts.push({ text: promptText });

    return {
      systemInstruction: { parts: [{ text: this.systemInstruction }] },
      contents: [...this.chatHistory, { role: 'user', parts }],
      generationConfig: { temperature: 0.25, maxOutputTokens: 2048 }
    };
  },

  async tryNetlifyProxy(userText, imgBase64, imgMime, retrievedDocs) {
    try {
      const payload = this.buildPayload(userText, imgBase64, imgMime, retrievedDocs);
      const resp = await fetch('/.netlify/functions/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (!resp.ok) return null;
      const data = await resp.json();
      const replyText = data.candidates?.[0]?.content?.parts?.[0]?.text;
      if (replyText) {
        this.chatHistory.push({ role: 'user', parts: payload.contents[payload.contents.length - 1].parts });
        this.chatHistory.push({ role: 'model', parts: [{ text: replyText }] });
        return replyText;
      }
      return null;
    } catch {
      return null;
    }
  },

  async callGeminiDirect(userText, imgBase64, imgMime, retrievedDocs) {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${this.apiKey}`;
    const payload = this.buildPayload(userText, imgBase64, imgMime, retrievedDocs);

    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
      const errJson = await response.json().catch(() => ({}));
      throw new Error(errJson.error?.message || `HTTP ${response.status}`);
    }

    const data = await response.json();
    const replyText = data.candidates?.[0]?.content?.parts?.[0]?.text || 'No se obtuvo respuesta del modelo.';
    this.chatHistory.push({ role: 'user', parts: payload.contents[payload.contents.length - 1].parts });
    this.chatHistory.push({ role: 'model', parts: [{ text: replyText }] });
    return replyText;
  },

  async fallbackLocalRAG(query, hasImage, retrievedDocs) {
    await new Promise((r) => setTimeout(r, 350));

    let response = '';
    if (hasImage) {
      response += `📸 **Captura recibida.** Para analizar visualmente el diagrama y texto manuscrito de tu imagen con Gemini Vision, introduce tu Gemini API Key arriba (o configura \`GEMINI_API_KEY\` en Netlify).\n\n`;
    }

    if (retrievedDocs.length > 0) {
      response += `### 📚 Resultados encontrados en los documentos del curso:\n`;
      retrievedDocs.forEach((doc) => {
        response += `\n**• ${doc.ref}**\n${doc.snippet}...\n`;
      });
      return response;
    }

    const q = (query || '').toLowerCase();
    if (q.includes('émbolo') || q.includes('muelle') || q.includes('fricci')) {
      return `### ⚙️ Cilindro con Émbolo, Muelle y Fricción (Tema 2 y 3)\n1. **Equilibrio:** $p_{gas}A = p_{amb}A + m_e g + k\\Delta x + F_{topes}$.\n2. **Trabajo lineal:** $W_{g\\to e} = \\frac{p_1+p_2}{2}(V_2-V_1)$.\n3. **Fricción:** $\\Delta T_e = W_{fricc}/(m_e c_e)$.`;
    }
    if (q.includes('remanso') || q.includes('mach') || q.includes('tobera')) {
      return `### ✈️ Magnitudes de Remanso (Tema 4)\n$T_0 = T + \\frac{w^2}{2c_p} = T(1 + \\frac{\\gamma-1}{2}M^2)$ y $p_0 = p(T_0/T)^{\\frac{\\gamma}{\\gamma-1}}$.`;
    }
    return `He consultado la base documental del curso pero no encontré coincidencias directas para esa frase. Prueba con términos específicos como *"entropía"*, *"Clausius"*, *"remanso"*, *"Redlich-Kwong"*, *"Clapeyron"* o añade tu Gemini API Key arriba para consultas abiertas y análisis visual de capturas.`;
  },

  appendMessage(role, text, imgSrc) {
    const container = document.getElementById('ai-messages-container');
    if (!container) return;

    const isUser = role === 'user';
    const msgDiv = document.createElement('div');
    msgDiv.className = `flex items-start gap-3 p-4 rounded-2xl ${
      isUser
        ? 'bg-sky-100/95 border border-sky-300 ml-6 md:ml-12'
        : 'bg-white border border-sky-200 mr-6 md:mr-12 shadow-sm'
    } mb-4 animate-fade-in`;

    const avatar = isUser
      ? `<div class="w-8 h-8 rounded-full bg-sky-700 flex items-center justify-center text-white shrink-0 font-bold text-xs shadow">Tú</div>`
      : `<div class="w-8 h-8 rounded-full bg-sky-600 flex items-center justify-center text-white shrink-0 font-bold text-sm shadow">🤖</div>`;

    let imgHtml = '';
    if (imgSrc) {
      imgHtml = `<div class="mb-2 max-w-xs rounded-xl overflow-hidden border border-sky-200 bg-white"><img src="${imgSrc}" class="w-full object-contain max-h-48" alt="Captura subida" /></div>`;
    }

    msgDiv.innerHTML = `
      ${avatar}
      <div class="flex-1 text-sm text-slate-800 leading-relaxed overflow-x-auto">
        ${imgHtml}
        <div class="katex-render max-w-none text-slate-700">
          ${this.formatMarkdown(text)}
        </div>
      </div>
    `;

    container.appendChild(msgDiv);
    container.scrollTop = container.scrollHeight;

    if (window.renderMathInElement) {
      window.renderMathInElement(msgDiv, {
        delimiters: [
          { left: '$$', right: '$$', display: true },
          { left: '$', right: '$', display: false }
        ],
        throwOnError: false
      });
    }
  },

  appendLoading(id) {
    const container = document.getElementById('ai-messages-container');
    if (!container) return;
    const div = document.createElement('div');
    div.id = id;
    div.className = 'flex items-center gap-3 p-3 text-xs text-sky-700 font-semibold animate-pulse';
    div.innerHTML = `<div class="w-6 h-6 rounded-full bg-sky-200 flex items-center justify-center text-xs">🤖</div><span>TermoBot está leyendo los apuntes y analizando tu consulta...</span>`;
    container.appendChild(div);
    container.scrollTop = container.scrollHeight;
  },

  removeLoading(id) {
    const el = document.getElementById(id);
    if (el) el.remove();
  },

  formatMarkdown(text) {
    if (!text) return '';
    return text
      .replace(/^### (.*$)/gim, '<h4 class="text-base font-bold text-sky-900 mt-2 mb-1">$1</h4>')
      .replace(/^## (.*$)/gim, '<h3 class="text-lg font-bold text-sky-950 mt-3 mb-1">$1</h3>')
      .replace(/\*\*(.*?)\*\*/gim, '<strong class="text-sky-950 font-semibold">$1</strong>')
      .replace(/`([^`]+)`/gim, '<code class="px-1.5 py-0.5 bg-sky-100 text-sky-900 rounded text-xs font-mono">$1</code>')
      .replace(/\n\n/g, '<div class="h-2"></div>')
      .replace(/\n/g, '<br/>');
  }
};
