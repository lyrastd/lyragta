var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));

// server.ts
var import_express = __toESM(require("express"), 1);
var import_path = __toESM(require("path"), 1);
var import_vite = require("vite");
var import_genai = require("@google/genai");
var import_dotenv = __toESM(require("dotenv"), 1);
import_dotenv.default.config();
var app = (0, import_express.default)();
var PORT = 3e3;
app.use(import_express.default.json({ limit: "25mb" }));
function getGeminiClient(customKey) {
  const apiKey = customKey || process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("API_KEY_MISSING");
  }
  return new import_genai.GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build"
      }
    }
  });
}
async function generateContentWithFallback(ai, params) {
  const primaryModel = params.model;
  try {
    return await ai.models.generateContent(params);
  } catch (error) {
    const errorStr = typeof error === "object" ? JSON.stringify(error) : String(error);
    const isServiceUnavailable = errorStr.includes("503") || errorStr.toLowerCase().includes("unavailable") || errorStr.toLowerCase().includes("high demand") || errorStr.toLowerCase().includes("spikes in demand") || errorStr.toLowerCase().includes("quota") || errorStr.toLowerCase().includes("limit");
    if (isServiceUnavailable && primaryModel !== "gemini-flash-latest") {
      console.warn(`[Gemini Fallback] Modelo ${primaryModel} indispon\xEDvel (Erro 503/Demanda). Tentando fallback resiliente com gemini-flash-latest...`);
      try {
        return await ai.models.generateContent({
          ...params,
          model: "gemini-flash-latest"
        });
      } catch (fallbackError) {
        console.warn(`[Gemini Fallback] Fallback para gemini-flash-latest tamb\xE9m falhou. Tentando gemini-3.1-flash-lite como \xFAltima alternativa...`);
        return await ai.models.generateContent({
          ...params,
          model: "gemini-3.1-flash-lite"
        });
      }
    }
    throw error;
  }
}
var CURATED_APPS = [
  {
    id: "curated-pomodoro",
    name: "Focus Timer Pomodoro",
    owner: "lucide-designs",
    description: "Temporizador Pomodoro minimalista com temas customiz\xE1veis, sons relaxantes de fundo, controle de ciclos e painel de hist\xF3rico estat\xEDstico.",
    stars: 1240,
    forks: 180,
    tags: ["HTML5", "CSS3", "JavaScript", "Focus", "Audio"],
    repoUrl: "https://github.com/lucide-designs/focus-pomodoro",
    demoUrl: "https://lucide-designs.github.io/focus-pomodoro",
    files: {
      html: `<!DOCTYPE html>
<html lang="pt-BR">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Focus Timer Pomodoro</title>
    <!-- Import standard Tailwind CDN for live render rendering -->
    <script src="https://cdn.tailwindcss.com"></script>
    <link href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;600&family=JetBrains+Mono&display=swap" rel="stylesheet">
    <style>
        body { font-family: 'Space Grotesk', sans-serif; }
        .mono { font-family: 'JetBrains Mono', monospace; }
    </style>
</head>
<body class="bg-slate-950 text-slate-100 min-h-screen flex flex-col justify-between p-4 overflow-x-hidden">
    <header class="max-w-md mx-auto w-full text-center py-4">
        <h1 class="text-2xl font-semibold tracking-tight text-amber-500">\u23F3 FocusFlow Pomodoro</h1>
        <p class="text-xs text-slate-400">Gerencie seus ciclos de foco e descanso com estilo</p>
    </header>

    <main class="max-w-md mx-auto w-full flex-grow flex flex-col justify-center items-center space-y-8">
        <!-- Timer Display Card -->
        <div class="bg-slate-900 border border-slate-800 rounded-3xl p-8 w-full text-center shadow-xl relative overflow-hidden">
            <div id="cycle-badge" class="absolute top-4 right-4 bg-amber-500/10 text-amber-400 text-xs px-3 py-1 rounded-full border border-amber-500/20">
                Foco #1
            </div>
            
            <div id="timer" class="text-7xl font-bold mono tracking-tighter text-slate-100 my-8">
                25:00
            </div>

            <!-- Controls -->
            <div class="flex justify-center items-center space-x-4">
                <button id="btn-toggle" class="bg-amber-500 hover:bg-amber-600 text-slate-950 font-semibold px-6 py-3 rounded-xl transition duration-200 shadow-lg shadow-amber-500/20">
                    Iniciar
                </button>
                <button id="btn-reset" class="bg-slate-800 hover:bg-slate-700 text-slate-200 px-5 py-3 rounded-xl transition duration-200">
                    Resetar
                </button>
            </div>
        </div>

        <!-- Mode Selectors -->
        <div class="grid grid-cols-3 gap-2 w-full max-w-sm">
            <button id="mode-focus" class="bg-amber-500/20 text-amber-400 border border-amber-500/30 text-sm py-2 rounded-lg font-medium transition duration-200">
                Focus (25m)
            </button>
            <button id="mode-short" class="bg-slate-900 hover:bg-slate-800 text-slate-400 text-sm py-2 rounded-lg font-medium transition duration-200">
                Curto (5m)
            </button>
            <button id="mode-long" class="bg-slate-900 hover:bg-slate-800 text-slate-400 text-sm py-2 rounded-lg font-medium transition duration-200">
                Longo (15m)
            </button>
        </div>

        <!-- Extra Controls (Sounds) -->
        <div class="bg-slate-900/50 border border-slate-800/60 rounded-2xl p-4 w-full">
            <h3 class="text-xs font-semibold text-slate-400 uppercase tracking-widest mb-3 text-center">Som de Fundo</h3>
            <div class="grid grid-cols-2 gap-2 text-xs">
                <button onclick="playAmbient('rain')" class="bg-slate-800 hover:bg-slate-700 p-2 rounded-lg text-slate-300">\u{1F327}\uFE0F Chuva</button>
                <button onclick="playAmbient('noise')" class="bg-slate-800 hover:bg-slate-700 p-2 rounded-lg text-slate-300">\u{1F525} Fogueira</button>
            </div>
        </div>
    </main>

    <footer class="max-w-md mx-auto w-full text-center py-4 text-xs text-slate-500">
        Criado como template de Foco Inteligente \u2022 Ajuste no ChatIDE
    </footer>

    <script>
        let duration = 25 * 60; // 25 mins in seconds
        let timeLeft = duration;
        let timerId = null;
        let cycleCount = 1;
        let currentMode = 'focus';

        const timerDisplay = document.getElementById('timer');
        const btnToggle = document.getElementById('btn-toggle');
        const btnReset = document.getElementById('btn-reset');
        const modeFocus = document.getElementById('mode-focus');
        const modeShort = document.getElementById('mode-short');
        const modeLong = document.getElementById('mode-long');
        const cycleBadge = document.getElementById('cycle-badge');

        function updateDisplay() {
            const minutes = Math.floor(timeLeft / 60);
            const seconds = timeLeft % 60;
            timerDisplay.textContent = \`\${String(minutes).padStart(2, '0')}:\${String(seconds).padStart(2, '0')}\`;
        }

        function setMode(mode, mins) {
            currentMode = mode;
            clearInterval(timerId);
            timerId = null;
            duration = mins * 60;
            timeLeft = duration;
            btnToggle.textContent = 'Iniciar';
            btnToggle.className = 'bg-amber-500 hover:bg-amber-600 text-slate-950 font-semibold px-6 py-3 rounded-xl transition duration-200 shadow-lg';
            
            // Buttons highlight
            [modeFocus, modeShort, modeLong].forEach(btn => {
                btn.className = "bg-slate-900 hover:bg-slate-800 text-slate-400 text-sm py-2 rounded-lg font-medium transition duration-200";
            });

            if (mode === 'focus') {
                modeFocus.className = "bg-amber-500/20 text-amber-400 border border-amber-500/30 text-sm py-2 rounded-lg font-medium transition duration-200";
                cycleBadge.textContent = \`Foco #\${cycleCount}\`;
                cycleBadge.className = "absolute top-4 right-4 bg-amber-500/10 text-amber-400 text-xs px-3 py-1 rounded-full border border-amber-500/20";
            } else if (mode === 'short') {
                modeShort.className = "bg-teal-500/20 text-teal-400 border border-teal-500/30 text-sm py-2 rounded-lg font-medium transition duration-200";
                cycleBadge.textContent = "Pausa Curta";
                cycleBadge.className = "absolute top-4 right-4 bg-teal-500/10 text-teal-400 text-xs px-3 py-1 rounded-full border border-teal-500/20";
            } else {
                modeLong.className = "bg-blue-500/20 text-blue-400 border border-blue-500/30 text-sm py-2 rounded-lg font-medium transition duration-200";
                cycleBadge.textContent = "Pausa Longa";
                cycleBadge.className = "absolute top-4 right-4 bg-blue-500/10 text-blue-400 text-xs px-3 py-1 rounded-full border border-blue-500/20";
            }
            updateDisplay();
        }

        modeFocus.addEventListener('click', () => setMode('focus', 25));
        modeShort.addEventListener('click', () => setMode('short', 5));
        modeLong.addEventListener('click', () => setMode('long', 15));

        btnToggle.addEventListener('click', () => {
            if (timerId) {
                clearInterval(timerId);
                timerId = null;
                btnToggle.textContent = 'Retomar';
                btnToggle.className = 'bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-semibold px-6 py-3 rounded-xl transition duration-200';
            } else {
                btnToggle.textContent = 'Pausar';
                btnToggle.className = 'bg-rose-500 hover:bg-rose-600 text-slate-100 font-semibold px-6 py-3 rounded-xl transition duration-200';
                timerId = setInterval(() => {
                    if (timeLeft > 0) {
                        timeLeft--;
                        updateDisplay();
                    } else {
                        clearInterval(timerId);
                        timerId = null;
                        alert("Ciclo encerrado!");
                        if (currentMode === 'focus') {
                            cycleCount++;
                            setMode('short', 5);
                        } else {
                            setMode('focus', 25);
                        }
                    }
                }, 1000);
            }
        });

        btnReset.addEventListener('click', () => {
            clearInterval(timerId);
            timerId = null;
            timeLeft = duration;
            btnToggle.textContent = 'Iniciar';
            btnToggle.className = 'bg-amber-500 hover:bg-amber-600 text-slate-950 font-semibold px-6 py-3 rounded-xl transition duration-200';
            updateDisplay();
        });

        function playAmbient(type) {
            console.log("Iniciando som de fundo: " + type);
            // Ambient sound alert simulation
        }

        updateDisplay();
    </script>
</body>
</html>`,
      css: `/* Adicione estilos extras caso queira */`,
      js: `// L\xF3gica integrada principal de temporiza\xE7\xE3o`
    }
  },
  {
    id: "curated-calculator",
    name: "Calculadora Cient\xEDfica Glassmorphism",
    owner: "neumorphic-ui",
    description: "Calculadora elegante baseada em Glassmorphism com anima\xE7\xF5es fluidas, suporte a hist\xF3rico de c\xE1lculos, opera\xE7\xF5es trigonom\xE9tricas e modo escuro nativo.",
    stars: 940,
    forks: 110,
    tags: ["HTML5", "CSS3", "JavaScript", "Utilidade", "Matem\xE1tica"],
    repoUrl: "https://github.com/neumorphic-ui/glass-calculator",
    demoUrl: "https://neumorphic-ui.github.io/glass-calculator",
    files: {
      html: `<!DOCTYPE html>
<html lang="pt-BR">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Calculadora Cient\xEDfica Glass</title>
    <script src="https://cdn.tailwindcss.com"></script>
    <link href="https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;600&family=JetBrains+Mono&display=swap" rel="stylesheet">
    <style>
        body { font-family: 'Outfit', sans-serif; }
        .mono { font-family: 'JetBrains Mono', monospace; }
        .glass {
            background: rgba(15, 23, 42, 0.45);
            backdrop-filter: blur(12px);
            -webkit-backdrop-filter: blur(12px);
            border: 1px solid rgba(255, 255, 255, 0.08);
        }
    </style>
</head>
<body class="bg-gradient-to-tr from-slate-950 via-slate-900 to-indigo-950 text-slate-200 min-h-screen flex flex-col justify-between p-4">
    <header class="text-center py-4">
        <h1 class="text-2xl font-semibold tracking-wide text-transparent bg-clip-text bg-gradient-to-r from-teal-400 to-indigo-400">\u{1F4CA} GlassCalc</h1>
        <p class="text-xs text-slate-400">Estilo e precis\xE3o matem\xE1tica de alta fidelidade</p>
    </header>

    <main class="w-full max-w-sm mx-auto flex-grow flex items-center justify-center">
        <div class="glass rounded-3xl p-6 w-full shadow-2xl">
            <!-- Display -->
            <div class="mb-5 text-right p-4 rounded-2xl bg-slate-950/60 border border-slate-800/40">
                <div id="history" class="text-slate-500 text-xs h-5 mono overflow-hidden"></div>
                <div id="display" class="text-4xl font-semibold text-teal-400 mono truncate mt-1">0</div>
            </div>

            <!-- Grid -->
            <div class="grid grid-cols-4 gap-2.5 text-sm font-medium">
                <!-- Row 1 -->
                <button onclick="clearAll()" class="col-span-2 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 p-4 rounded-xl transition duration-150">AC</button>
                <button onclick="backspace()" class="bg-slate-800/50 hover:bg-slate-800 text-slate-300 p-4 rounded-xl transition duration-150">\u232B</button>
                <button onclick="addOp('/')" class="bg-indigo-500/20 hover:bg-indigo-500/30 text-indigo-400 p-4 rounded-xl transition duration-150 font-bold">\xF7</button>
                
                <!-- Row 2 -->
                <button onclick="addNum('7')" class="bg-slate-850/50 hover:bg-slate-800 text-slate-100 p-4 rounded-xl transition duration-150">7</button>
                <button onclick="addNum('8')" class="bg-slate-850/50 hover:bg-slate-800 text-slate-100 p-4 rounded-xl transition duration-150">8</button>
                <button onclick="addNum('9')" class="bg-slate-850/50 hover:bg-slate-800 text-slate-100 p-4 rounded-xl transition duration-150">9</button>
                <button onclick="addOp('*')" class="bg-indigo-500/20 hover:bg-indigo-500/30 text-indigo-400 p-4 rounded-xl transition duration-150 font-bold">\xD7</button>

                <!-- Row 3 -->
                <button onclick="addNum('4')" class="bg-slate-850/50 hover:bg-slate-800 text-slate-100 p-4 rounded-xl transition duration-150">4</button>
                <button onclick="addNum('5')" class="bg-slate-850/50 hover:bg-slate-800 text-slate-100 p-4 rounded-xl transition duration-150">5</button>
                <button onclick="addNum('6')" class="bg-slate-850/50 hover:bg-slate-800 text-slate-100 p-4 rounded-xl transition duration-150">6</button>
                <button onclick="addOp('-')" class="bg-indigo-500/20 hover:bg-indigo-500/30 text-indigo-400 p-4 rounded-xl transition duration-150 font-bold">-</button>

                <!-- Row 4 -->
                <button onclick="addNum('1')" class="bg-slate-850/50 hover:bg-slate-800 text-slate-100 p-4 rounded-xl transition duration-150">1</button>
                <button onclick="addNum('2')" class="bg-slate-850/50 hover:bg-slate-800 text-slate-100 p-4 rounded-xl transition duration-150">2</button>
                <button onclick="addNum('3')" class="bg-slate-850/50 hover:bg-slate-800 text-slate-100 p-4 rounded-xl transition duration-150">3</button>
                <button onclick="addOp('+')" class="bg-indigo-500/20 hover:bg-indigo-500/30 text-indigo-400 p-4 rounded-xl transition duration-150 font-bold">+</button>

                <!-- Row 5 -->
                <button onclick="addNum('0')" class="col-span-2 bg-slate-850/50 hover:bg-slate-800 text-slate-100 p-4 rounded-xl transition duration-150">0</button>
                <button onclick="addNum('.')" class="bg-slate-850/50 hover:bg-slate-800 text-slate-100 p-4 rounded-xl transition duration-150 font-bold">.</button>
                <button onclick="calculate()" class="bg-gradient-to-r from-teal-500 to-indigo-500 hover:opacity-90 text-slate-950 font-bold p-4 rounded-xl transition duration-150 text-lg">=</button>
            </div>
        </div>
    </main>

    <footer class="text-center py-4 text-xs text-slate-500">
        Design Neum\xF3rfico \u2022 Use ChatIDE para personalizar cores e fun\xE7\xF5es adicionais
    </footer>

    <script>
        const display = document.getElementById('display');
        const history = document.getElementById('history');
        let currentInput = '';
        let shouldReset = false;

        function addNum(val) {
            if (shouldReset) {
                currentInput = '';
                shouldReset = false;
            }
            if (val === '.' && currentInput.includes('.')) return;
            if (currentInput === '0' && val !== '.') {
                currentInput = val;
            } else {
                currentInput += val;
            }
            updateDisplay();
        }

        function addOp(op) {
            if (shouldReset) shouldReset = false;
            if (currentInput === '') {
                if (display.textContent !== '0') {
                    currentInput = display.textContent + op;
                } else return;
            } else {
                const lastChar = currentInput[currentInput.length - 1];
                if (['+', '-', '*', '/'].includes(lastChar)) {
                    currentInput = currentInput.slice(0, -1) + op;
                } else {
                    currentInput += op;
                }
            }
            updateDisplay();
        }

        function clearAll() {
            currentInput = '';
            history.textContent = '';
            display.textContent = '0';
        }

        function backspace() {
            currentInput = currentInput.slice(0, -1);
            if (currentInput === '') display.textContent = '0';
            else updateDisplay();
        }

        function calculate() {
            if (currentInput === '') return;
            try {
                // Evaluates mathematically safely on simpler terms
                const expr = currentInput;
                const result = eval(expr);
                history.textContent = expr + ' =';
                display.textContent = Number(result.toFixed(8)).toString();
                currentInput = display.textContent;
                shouldReset = true;
            } catch (error) {
                display.textContent = 'Erro';
                shouldReset = true;
            }
        }

        function updateDisplay() {
            display.textContent = currentInput || '0';
        }
    </script>
</body>
</html>`,
      css: `/* Custom CSS values */`,
      js: `// Funcionalidades da calculadora`
    }
  },
  {
    id: "curated-todo",
    name: "TaskManager - Lista de Tarefas Gamificada",
    owner: "gamify-devs",
    description: "Lista de tarefas interativa com sistema de pontos, barras de progresso de conclus\xE3o, efeitos sonoros estilizados e confetes festivos para tarefas finalizadas.",
    stars: 870,
    forks: 92,
    tags: ["HTML5", "CSS3", "JavaScript", "Gamifica\xE7\xE3o", "Produtividade"],
    repoUrl: "https://github.com/gamify-devs/gamified-tasks",
    demoUrl: "https://gamify-devs.github.io/gamified-tasks",
    files: {
      html: `<!DOCTYPE html>
<html lang="pt-BR">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Gamified Tasks</title>
    <script src="https://cdn.tailwindcss.com"></script>
    <script src="https://cdn.jsdelivr.net/npm/canvas-confetti@1.6.0/dist/confetti.browser.min.js"></script>
    <link href="https://fonts.googleapis.com/css2?family=Outfit:wght@400;600;700&display=swap" rel="stylesheet">
    <style>
        body { font-family: 'Outfit', sans-serif; }
    </style>
</head>
<body class="bg-slate-950 text-slate-100 min-h-screen flex flex-col justify-between p-4">
    <header class="max-w-md mx-auto w-full text-center py-4">
        <h1 class="text-3xl font-bold tracking-tight text-indigo-400">\u2694\uFE0F TaskQuest</h1>
        <p class="text-xs text-slate-400 mt-1">Transforme suas tarefas di\xE1rias em conquistas</p>
    </header>

    <main class="max-w-md mx-auto w-full flex-grow flex flex-col justify-start space-y-6">
        <!-- XP Points Bar -->
        <div class="bg-indigo-950/40 border border-indigo-500/20 p-4 rounded-2xl">
            <div class="flex justify-between items-center mb-2">
                <span id="level-lbl" class="text-xs font-bold text-indigo-300 uppercase">N\xEDvel 1 Warrior</span>
                <span id="xp-lbl" class="text-xs font-bold text-amber-400 mono">0 / 100 XP</span>
            </div>
            <div class="w-full bg-slate-900 h-2.5 rounded-full overflow-hidden border border-slate-800">
                <div id="xp-bar" class="bg-gradient-to-r from-indigo-500 to-amber-500 h-full w-0 transition-all duration-300"></div>
            </div>
        </div>

        <!-- Add Input -->
        <form id="todo-form" class="flex gap-2">
            <input id="todo-input" type="text" placeholder="Adicionar nova miss\xE3o de hoje..." required 
                   class="flex-grow bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 text-slate-200 focus:outline-none focus:border-indigo-500 text-sm">
            <button type="submit" class="bg-indigo-600 hover:bg-indigo-500 px-5 rounded-xl font-semibold transition duration-200 flex items-center justify-center">
                + Add
            </button>
        </form>

        <!--\u7684\u4EFB\u52A1 List -->
        <div class="space-y-2 flex-grow" id="task-list">
            <!-- Dynamically populated -->
        </div>
    </main>

    <footer class="max-w-md mx-auto w-full text-center py-4 text-xs text-slate-500">
        TaskQuest \u2022 Use ChatIDE para incluir recompensas e n\xEDveis customizados
    </footer>

    <script>
        const form = document.getElementById('todo-form');
        const input = document.getElementById('todo-input');
        const list = document.getElementById('task-list');
        const xpLabel = document.getElementById('xp-lbl');
        const xpBar = document.getElementById('xp-bar');
        const levelLabel = document.getElementById('level-lbl');

        let xp = 0;
        let level = 1;

        let tasks = [
            { id: 1, text: "Completar Desafio de C\xF3digo", done: false, xpReward: 30 },
            { id: 2, text: "Beber 2 litros de \xE1gua", done: true, xpReward: 15 },
        ];

        function triggerConfetti() {
            confetti({
                particleCount: 100,
                spread: 70,
                origin: { y: 0.6 }
            });
        }

        function render() {
            list.innerHTML = '';
            
            if (tasks.length === 0) {
                list.innerHTML = \`<div class="text-slate-500 text-center py-8 text-sm">Nenhuma miss\xE3o no radar por enquanto! Add novos objetivos.</div>\`;
                return;
            }

            tasks.forEach(task => {
                const item = document.createElement('div');
                item.className = \`flex items-center justify-between p-4 rounded-xl border transition-all duration-200 \${task.done ? 'bg-slate-900/30 border-slate-900 text-slate-500' : 'bg-slate-900 border-slate-800 text-slate-200 hover:border-slate-700'}\`;
                
                item.innerHTML = \`
                    <div class="flex items-center space-x-3 flex-grow cursor-pointer" onclick="toggleTask(\${task.id})">
                        <input type="checkbox" \${task.done ? 'checked' : ''} class="w-4 h-4 rounded accent-indigo-500 pointer-events-none">
                        <span class="text-sm \${task.done ? 'line-through text-slate-600' : 'font-medium'}">\${task.text}</span>
                    </div>
                    <div class="flex items-center space-x-3">
                        <span class="text-xs font-semibold \${task.done ? 'text-slate-600' : 'text-amber-400'}">+\${task.xpReward} XP</span>
                        <button onclick="deleteTask(\${task.id})" class="text-rose-500 hover:text-rose-400 text-xs px-2 py-1 bg-rose-500/10 rounded transition duration-200">Excluir</button>
                    </div>
                \`;
                list.appendChild(item);
            });

            // Update Level / XP
            const calculatedXP = tasks.reduce((acc, t) => t.done ? acc + t.xpReward : acc, 0);
            xp = calculatedXP % 100;
            level = Math.floor(calculatedXP / 100) + 1;

            levelLabel.textContent = \`N\xEDvel \${level} Warrior\`;
            xpLabel.textContent = \`\${xp} / 100 XP\`;
            xpBar.style.width = \`\${xp}%\`;
        }

        window.toggleTask = function(id) {
            const task = tasks.find(t => t.id === id);
            if (task) {
                task.done = !task.done;
                if (task.done) {
                    triggerConfetti();
                }
                render();
            }
        };

        window.deleteTask = function(id) {
            tasks = tasks.filter(t => t.id !== id);
            render();
        };

        form.addEventListener('submit', (e) => {
            e.preventDefault();
            const text = input.value.trim();
            if (!text) return;
            
            tasks.push({
                id: Date.now(),
                text: text,
                done: false,
                xpReward: Math.floor(Math.random() * 20) + 15
            });

            input.value = '';
            render();
        });

        render();
    </script>
</body>
</html>`,
      css: ``,
      js: ``
    }
  }
];
var faviconUrlCache = /* @__PURE__ */ new Map();
var faviconBufferCache = /* @__PURE__ */ new Map();
app.get("/api/proxy-favicon", async (req, res) => {
  const targetUrl = req.query.url || "";
  const name = req.query.name || "";
  const owner = req.query.owner || "";
  const sendFallbackSvg = (char) => {
    const uppercaseChar = (char || "?").charAt(0).toUpperCase();
    const colors = [
      "#3b82f6",
      "#10b981",
      "#8b5cf6",
      "#ec4899",
      "#f59e0b",
      "#ef4444",
      "#06b6d4",
      "#14b8a6",
      "#6366f1",
      "#a855f7"
    ];
    const colorIndex = uppercaseChar.charCodeAt(0) % colors.length;
    const color = colors[colorIndex];
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100" height="100">
      <defs>
        <linearGradient id="grad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" style="stop-color:${color};stop-opacity:1" />
          <stop offset="100%" style="stop-color:${color};stop-opacity:0.75" />
        </linearGradient>
      </defs>
      <circle cx="50" cy="50" r="48" fill="url(#grad)" stroke="#ffffff" stroke-width="4" stroke-opacity="0.15" />
      <text x="50" y="58" font-family="'Inter', sans-serif, system-ui" font-size="38" font-weight="900" fill="#ffffff" text-anchor="middle" dominant-baseline="middle">${uppercaseChar}</text>
    </svg>`;
    res.setHeader("Content-Type", "image/svg+xml");
    res.setHeader("Cache-Control", "public, max-age=86400");
    return res.send(svg);
  };
  if (!targetUrl) {
    return sendFallbackSvg(name || "?");
  }
  if (faviconUrlCache.has(targetUrl)) {
    const winnerUrl2 = faviconUrlCache.get(targetUrl);
    if (winnerUrl2 === "fallback") {
      return sendFallbackSvg(name || "?");
    }
    if (faviconBufferCache.has(winnerUrl2)) {
      const cached = faviconBufferCache.get(winnerUrl2);
      res.setHeader("Content-Type", cached.contentType);
      res.setHeader("Cache-Control", "public, max-age=86400");
      return res.send(cached.buffer);
    }
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 1500);
      const direct = await fetch(winnerUrl2, {
        headers: { "User-Agent": "Mozilla/5.0" },
        signal: controller.signal
      });
      clearTimeout(timeoutId);
      if (direct.ok) {
        const contentType = direct.headers.get("content-type") || "image/x-icon";
        const ab = await direct.arrayBuffer();
        const buf = Buffer.from(ab);
        faviconBufferCache.set(winnerUrl2, { buffer: buf, contentType });
        res.setHeader("Content-Type", contentType);
        res.setHeader("Cache-Control", "public, max-age=86400");
        return res.send(buf);
      }
    } catch (e) {
      faviconUrlCache.delete(targetUrl);
    }
  }
  let parsedUrl;
  try {
    let cleanUrl = targetUrl.trim();
    if (!/^https?:\/\//i.test(cleanUrl)) {
      cleanUrl = "https://" + cleanUrl;
    }
    parsedUrl = new URL(cleanUrl);
  } catch (err) {
    return sendFallbackSvg(name || "?");
  }
  const origin = parsedUrl.origin;
  const candidates = [];
  const scrapedFirstTier = /* @__PURE__ */ new Set();
  const pathParts = parsedUrl.pathname.split("/").filter(Boolean);
  const potentialPaths = ["/"];
  let isFileAtEnd = false;
  if (pathParts.length > 0) {
    const lastPart = pathParts[pathParts.length - 1];
    if (lastPart.includes(".") && !lastPart.startsWith(".")) {
      isFileAtEnd = true;
    }
  }
  const cleanParts = isFileAtEnd ? pathParts.slice(0, -1) : pathParts;
  for (let i = cleanParts.length; i >= 1; i--) {
    potentialPaths.push("/" + cleanParts.slice(0, i).join("/") + "/");
  }
  const baseDirectories = Array.from(new Set(potentialPaths.map((p) => p.replace(/\/+/g, "/"))));
  const resolveToAbsolute = (rawPath) => {
    if (!rawPath) return "";
    rawPath = rawPath.trim();
    if (rawPath.startsWith("http://") || rawPath.startsWith("https://")) {
      return rawPath;
    }
    if (rawPath.startsWith("//")) {
      return "https:" + rawPath;
    }
    if (rawPath.startsWith("/")) {
      return origin + rawPath;
    }
    const pathEndIndex = parsedUrl.pathname.lastIndexOf("/");
    const dir = pathEndIndex !== -1 ? parsedUrl.pathname.substring(0, pathEndIndex + 1) : "/";
    return origin + dir + rawPath;
  };
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 2e3);
    const htmlRes = await fetch(parsedUrl.href, {
      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/115.0.0.0 Safari/537.36",
        "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8"
      },
      signal: controller.signal
    });
    clearTimeout(timeoutId);
    if (htmlRes.ok) {
      const html = await htmlRes.text();
      const linkRegex = /<link\s+[^>]*>/gi;
      let match;
      while ((match = linkRegex.exec(html)) !== null) {
        const linkTag = match[0];
        if (/rel=["']?[^"']*\b(?:icon|favicon|shortcut|apple-touch|logo)\b[^"']*["']?/i.test(linkTag)) {
          const hrefMatch = /href=["']([^"']+)["']/i.exec(linkTag) || /href=([^ >]+)/i.exec(linkTag);
          if (hrefMatch && hrefMatch[1]) {
            const pathValue = hrefMatch[1].trim().replace(/^['"]|["']$/g, "");
            const abs = resolveToAbsolute(pathValue);
            if (abs) {
              candidates.push(abs);
              scrapedFirstTier.add(abs);
            }
          }
        }
      }
      const manifestMatch = /href=["']([^"']+\.webmanifest|[^"']+\bmanifest\.json\b[^"']*)["']/i.exec(html) || /href=([^ >]+\.json|[^ >]+\.webmanifest)/i.exec(html);
      if (manifestMatch && manifestMatch[1]) {
        const manifestUrl = resolveToAbsolute(manifestMatch[1].trim().replace(/^['"]|["']$/g, ""));
        try {
          const manifestCtrl = new AbortController();
          const manifestTimeout = setTimeout(() => manifestCtrl.abort(), 1200);
          const manifestRes = await fetch(manifestUrl, {
            headers: { "User-Agent": "Mozilla/5.0" },
            signal: manifestCtrl.signal
          });
          clearTimeout(manifestTimeout);
          if (manifestRes.ok) {
            const manifestData = await manifestRes.json();
            if (manifestData && Array.isArray(manifestData.icons) && manifestData.icons.length > 0) {
              for (const iconObj of manifestData.icons) {
                if (iconObj && iconObj.src) {
                  const src = iconObj.src.trim();
                  let absManifestIcon = "";
                  if (src.startsWith("http://") || src.startsWith("https://")) {
                    absManifestIcon = src;
                  } else if (src.startsWith("//")) {
                    absManifestIcon = "https:" + src;
                  } else if (src.startsWith("/")) {
                    absManifestIcon = origin + src;
                  } else {
                    const cleanMani = manifestUrl.split("?")[0];
                    const dirEndIndex = cleanMani.lastIndexOf("/");
                    const mDir = dirEndIndex !== -1 ? cleanMani.substring(0, dirEndIndex + 1) : "/";
                    absManifestIcon = mDir + src;
                  }
                  candidates.push(absManifestIcon);
                  scrapedFirstTier.add(absManifestIcon);
                }
              }
            }
          }
        } catch (e) {
        }
      }
      const metaRegex = /<meta\s+[^>]*>/gi;
      while ((match = metaRegex.exec(html)) !== null) {
        const metaTag = match[0];
        if (/(?:property|name)=["']?[^"']*\b(?:image|logo|tileimage|favicon)\b[^"']*["']?/i.test(metaTag)) {
          const contentMatch = /content=["']([^"']+)["']/i.exec(metaTag) || /content=([^ >]+)/i.exec(metaTag);
          if (contentMatch && contentMatch[1]) {
            const pathValue = contentMatch[1].trim().replace(/^['"]|["']$/g, "");
            const abs = resolveToAbsolute(pathValue);
            if (abs) {
              candidates.push(abs);
              scrapedFirstTier.add(abs);
            }
          }
        }
      }
      const imgRegex = /<img\s+[^>]*>/gi;
      let imgCount = 0;
      while ((match = imgRegex.exec(html)) !== null && imgCount < 5) {
        const imgTag = match[0];
        if (/\b(?:logo|brand|icon|avatar)\b/i.test(imgTag)) {
          const srcMatch = /src=["']([^"']+)["']/i.exec(imgTag) || /src=([^ >]+)/i.exec(imgTag);
          if (srcMatch && srcMatch[1]) {
            const pathValue = srcMatch[1].trim().replace(/^['"]|["']$/g, "");
            const abs = resolveToAbsolute(pathValue);
            if (abs) {
              candidates.push(abs);
              scrapedFirstTier.add(abs);
              imgCount++;
            }
          }
        }
      }
    }
  } catch (scrapeErr) {
  }
  const DIRS = ["", "public/", "assets/", "src/", "src/assets/", "public/assets/", "images/", "img/", "static/", "assets/images/", "assets/img/", "assets/icons/", "assets/logos/", "icons/", "logos/"];
  const TERMS = ["favicon", "logo", "icon", "icone", "avatar", "brand", "logo-icon", "app", "thumbnail", "app-icon"];
  const EXTS = ["png", "ico", "svg", "jpg", "jpeg", "gif", "webp"];
  for (const baseDir of baseDirectories) {
    for (const d of DIRS) {
      for (const t of TERMS) {
        for (const ex of EXTS) {
          candidates.push(origin + baseDir + d + t + "." + ex);
        }
      }
    }
  }
  if (owner && name) {
    try {
      const gitHeaders = {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/115.0.0.0 Safari/537.36"
      };
      if (process.env.GITHUB_TOKEN) {
        gitHeaders["Authorization"] = `token ${process.env.GITHUB_TOKEN}`;
      } else if (process.env.GH_TOKEN) {
        gitHeaders["Authorization"] = `token ${process.env.GH_TOKEN}`;
      }
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 1800);
      const treeRes = await fetch(`https://api.github.com/repos/${owner}/${name}/git/trees/main?recursive=1`, {
        headers: gitHeaders,
        signal: controller.signal
      }).catch(() => null);
      clearTimeout(timeoutId);
      let treeData = null;
      if (treeRes && treeRes.ok) {
        treeData = await treeRes.json();
      } else {
        const masterCtrl = new AbortController();
        const masterTimeout = setTimeout(() => masterCtrl.abort(), 1500);
        const treeResMaster = await fetch(`https://api.github.com/repos/${owner}/${name}/git/trees/master?recursive=1`, {
          headers: gitHeaders,
          signal: masterCtrl.signal
        }).catch(() => null);
        clearTimeout(masterTimeout);
        if (treeResMaster && treeResMaster.ok) {
          treeData = await treeResMaster.json();
        }
      }
      if (treeData && Array.isArray(treeData.tree)) {
        const treeCandidates = treeData.tree.filter((f) => f.type === "blob" && EXTS.some((ext) => f.path.toLowerCase().endsWith("." + ext))).map((f) => {
          const pathLower = f.path.toLowerCase();
          let score = 0;
          if (TERMS.some((kw) => pathLower.includes(kw))) {
            score += 20;
          }
          if (pathLower.includes("favicon")) {
            score += 10;
          }
          if (pathLower.includes("logo")) {
            score += 8;
          }
          if (pathLower.includes("public/") || pathLower.includes("assets/")) {
            score += 4;
          }
          return { path: f.path, score };
        }).sort((a, b) => b.score - a.score).slice(0, 18);
        for (const tc of treeCandidates) {
          candidates.push(`https://raw.githubusercontent.com/${owner}/${name}/main/${tc.path}`);
          candidates.push(`https://raw.githubusercontent.com/${owner}/${name}/master/${tc.path}`);
        }
      }
    } catch (e) {
    }
    for (const d of DIRS) {
      for (const t of TERMS) {
        for (const ex of EXTS) {
          const tcPath = d + t + "." + ex;
          candidates.push(`https://raw.githubusercontent.com/${owner}/${name}/main/${tcPath}`);
          candidates.push(`https://raw.githubusercontent.com/${owner}/${name}/master/${tcPath}`);
        }
      }
    }
  }
  const rawUniqueUrls = Array.from(new Set(candidates)).filter((url) => {
    try {
      new URL(url);
      return true;
    } catch {
      return false;
    }
  });
  const scoredUrls = rawUniqueUrls.map((url) => {
    const lower = url.toLowerCase();
    let score = 0;
    if (scrapedFirstTier.has(url)) {
      score += 500;
    }
    if (lower.includes("/favicon")) score += 80;
    else if (lower.includes("/logo")) score += 70;
    else if (lower.includes("/icon")) score += 60;
    else if (lower.includes("/brand")) score += 50;
    else if (lower.includes("/avatar")) score += 40;
    else if (lower.includes("/app")) score += 30;
    if (lower.includes("/public/")) score += 20;
    else if (lower.includes("/assets/")) score += 18;
    else if (lower.includes("/img/") || lower.includes("/images/")) score += 15;
    else if (lower.includes("/static/")) score += 10;
    else if (lower.includes("/src/")) score += 5;
    if (lower.endsWith(".ico")) score += 30;
    else if (lower.endsWith(".png")) score += 25;
    else if (lower.endsWith(".svg")) score += 20;
    else if (lower.endsWith(".jpg") || lower.endsWith(".jpeg")) score += 10;
    else if (lower.endsWith(".webp")) score += 8;
    else if (lower.endsWith(".gif")) score += 5;
    return { url, score };
  });
  scoredUrls.sort((a, b) => b.score - a.score);
  const uniqueUrls = scoredUrls.map((u) => u.url);
  const batchSize = 10;
  let winnerUrl = "";
  let winnerBuffer = null;
  let winnerContentType = "image/x-icon";
  for (let i = 0; i < uniqueUrls.length; i += batchSize) {
    const batch = uniqueUrls.slice(i, i + batchSize);
    const results = await Promise.all(
      batch.map(async (url) => {
        try {
          const controller = new AbortController();
          const checkTimeout = setTimeout(() => controller.abort(), 1200);
          const resCheck = await fetch(url, {
            method: "GET",
            headers: {
              "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/115.0.0.0 Safari/537.36",
              "Accept": "image/avif,image/webp,image/apng,image/svg+xml,image/*,*/*;q=0.8",
              "Range": "bytes=0-4096"
            },
            signal: controller.signal
          });
          clearTimeout(checkTimeout);
          if (resCheck.ok || resCheck.status === 206) {
            const cType = resCheck.headers.get("content-type") || "";
            if (cType.includes("image") || url.endsWith(".ico") || url.endsWith(".png") || url.endsWith(".svg")) {
              return { url, cType, ok: true };
            }
          }
        } catch {
          try {
            const controller = new AbortController();
            const checkTimeout = setTimeout(() => controller.abort(), 1e3);
            const resClassic = await fetch(url, {
              headers: {
                "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/115.0.0.0 Safari/537.36",
                "Accept": "image/avif,image/webp,image/apng,image/svg+xml,image/*,*/*;q=0.8"
              },
              signal: controller.signal
            });
            clearTimeout(checkTimeout);
            if (resClassic.ok) {
              const cType = resClassic.headers.get("content-type") || "";
              if (cType.includes("image") || url.endsWith(".ico") || url.endsWith(".png") || url.endsWith(".svg")) {
                return { url, cType, ok: true };
              }
            }
          } catch {
          }
        }
        return { url, cType: "", ok: false };
      })
    );
    const winner = results.find((r) => r.ok);
    if (winner) {
      try {
        const fetchControl = new AbortController();
        const fetchTimeout = setTimeout(() => fetchControl.abort(), 2e3);
        const finalGet = await fetch(winner.url, { signal: fetchControl.signal });
        clearTimeout(fetchTimeout);
        if (finalGet.ok) {
          const ab = await finalGet.arrayBuffer();
          winnerUrl = winner.url;
          winnerBuffer = Buffer.from(ab);
          winnerContentType = finalGet.headers.get("content-type") || winner.cType || "image/x-icon";
          break;
        }
      } catch {
      }
    }
  }
  if (!winnerBuffer) {
    try {
      const backupIcons = [
        `https://icons.duckduckgo.com/ip3/${parsedUrl.hostname}.ico`,
        `https://www.google.com/s2/favicons?domain=${parsedUrl.hostname}&sz=64`
      ];
      for (const bUrl of backupIcons) {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 1200);
        const backupRes = await fetch(bUrl, { signal: controller.signal });
        clearTimeout(timeoutId);
        if (backupRes.ok) {
          const ab = await backupRes.arrayBuffer();
          winnerUrl = bUrl;
          winnerBuffer = Buffer.from(ab);
          winnerContentType = backupRes.headers.get("content-type") || "image/x-icon";
          break;
        }
      }
    } catch {
    }
  }
  if (!winnerBuffer && owner) {
    try {
      const gitAvatarUrl = `https://github.com/${encodeURIComponent(owner)}.png?size=64`;
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 1200);
      const avatarRes = await fetch(gitAvatarUrl, { signal: controller.signal });
      clearTimeout(timeoutId);
      if (avatarRes.ok) {
        const ab = await avatarRes.arrayBuffer();
        winnerUrl = gitAvatarUrl;
        winnerBuffer = Buffer.from(ab);
        winnerContentType = "image/png";
      }
    } catch {
    }
  }
  if (winnerUrl && winnerBuffer) {
    faviconUrlCache.set(targetUrl, winnerUrl);
    faviconBufferCache.set(winnerUrl, { buffer: winnerBuffer, contentType: winnerContentType });
    res.setHeader("Content-Type", winnerContentType);
    res.setHeader("Cache-Control", "public, max-age=86400");
    return res.send(winnerBuffer);
  }
  faviconUrlCache.set(targetUrl, "fallback");
  return sendFallbackSvg(name || "?");
});
app.post("/api/search", async (req, res) => {
  const { query, customKey } = req.body;
  let searchQueryInput = (query || "").trim();
  let isRandomized = false;
  if (!searchQueryInput) {
    isRandomized = true;
    const randomKeywords = [
      "space-shooter",
      "retro-game",
      "virtual-piano",
      "canvas-physics",
      "pixel-draw",
      "synthwaves",
      "tetris",
      "habit-tracker",
      "music-player",
      "drawing-app",
      "clock-animation",
      "weather-dashboard",
      "typing-test"
    ];
    searchQueryInput = randomKeywords[Math.floor(Math.random() * randomKeywords.length)];
    console.log(`Buscando aplicativo aleat\xF3rio para startup: ${searchQueryInput}`);
  }
  const isUsername = searchQueryInput.startsWith("@") || searchQueryInput.startsWith("user:") || !searchQueryInput.includes(" ") && searchQueryInput.length < 30 && searchQueryInput.match(/^[a-zA-Z0-9-_]+$/);
  const cleanUser = isUsername ? searchQueryInput.replace(/^@/, "").replace(/^user:/, "").trim() : "";
  try {
    let rawRepos = [];
    if (isUsername && cleanUser) {
      console.log(`Buscando reposit\xF3rios do usu\xE1rio GitHub: ${cleanUser}`);
      const ghRes = await fetch(`https://api.github.com/users/${encodeURIComponent(cleanUser)}/repos?sort=updated&per_page=12`, {
        headers: { "User-Agent": "WebAppRefinerChatIDE" }
      });
      if (ghRes.ok) {
        rawRepos = await ghRes.json();
      } else {
        console.warn(`Github API retornou erro ao buscar usu\xE1rio ${cleanUser}: ${ghRes.status}`);
      }
    } else {
      console.log(`Buscando no GitHub pela descri\xE7\xE3o/t\xF3pico: ${searchQueryInput}`);
      const ghRes = await fetch(`https://api.github.com/search/repositories?q=${encodeURIComponent(searchQueryInput)}+topic:html+OR+topic:javascript+OR+topic:css&sort=stars&order=desc&per_page=12`, {
        headers: { "User-Agent": "WebAppRefinerChatIDE" }
      });
      if (ghRes.ok) {
        const ghData = await ghRes.json();
        rawRepos = ghData.items || [];
      } else {
        console.warn(`Github API retornou erro ao buscar t\xF3picos: ${ghRes.status}`);
      }
    }
    let results = [];
    if (rawRepos && rawRepos.length > 0) {
      results = rawRepos.map((repo) => {
        let tags = [];
        if (repo.topics && repo.topics.length > 0) {
          tags = repo.topics.slice(0, 5).map((t) => {
            const lower = t.toLowerCase();
            if (lower === "javascript" || lower === "js") return "JavaScript";
            if (lower === "css" || lower === "css3") return "CSS3";
            if (lower === "html" || lower === "html5") return "HTML5";
            if (lower === "typescript" || lower === "ts") return "TypeScript";
            return t.charAt(0).toUpperCase() + t.slice(1);
          });
        } else {
          const mainLang = repo.language ? repo.language : "HTML";
          if (mainLang.toLowerCase() === "javascript") {
            tags = ["HTML5", "CSS3", "JavaScript"];
          } else if (mainLang.toLowerCase() === "typescript") {
            tags = ["HTML5", "CSS3", "TypeScript"];
          } else if (mainLang.toLowerCase() === "css") {
            tags = ["HTML5", "CSS3", "JavaScript"];
          } else {
            tags = ["HTML5", "CSS3", "JavaScript"];
          }
        }
        return {
          id: `gh-${repo.id}`,
          name: repo.name.replace(/[-_]/g, " "),
          owner: repo.owner?.login || "desconhecido",
          ownerAvatar: repo.owner?.avatar_url || "",
          description: repo.description || "Aplica\xE7\xE3o web aberta hospedada no GitHub. Sem descri\xE7\xE3o fornecida.",
          stars: repo.stargazers_count || 0,
          forks: repo.forks_count || 0,
          tags,
          repoUrl: repo.html_url,
          demoUrl: repo.homepage || `https://${repo.owner?.login}.github.io/${repo.name}`
        };
      });
    }
    if (!isUsername && results.length > 0) {
      try {
        const ai = getGeminiClient(customKey);
        const enrichmentPrompt = `
          O usu\xE1rio buscou por: "${searchQueryInput}".
          Temos os seguintes reposit\xF3rios reais vindos do GitHub: ${JSON.stringify(results.map((r) => ({ id: r.id, name: r.name, description: r.description, tags: r.tags })))}.
          Com base no pedido do usu\xE1rio, de forma puramente anal\xEDtica, ordene os itens colocando os que mais se aproximam da inten\xE7\xE3o de busca primeiro.
          Retorne a lista de IDs em ordem de proximidade sem alterar o conte\xFAdo. Se nenhum for diretamente pr\xF3ximo, tente as melhores escolhas.
          Retorne a ordem perfeita em formato JSON contendo uma matriz ordenada de strings com as IDs. Exemplo: {"order": ["gh-123", "gh-456"]}
        `;
        const response = await generateContentWithFallback(ai, {
          model: "gemini-3.5-flash",
          contents: enrichmentPrompt,
          config: {
            responseMimeType: "application/json",
            responseSchema: {
              type: import_genai.Type.OBJECT,
              properties: {
                order: {
                  type: import_genai.Type.ARRAY,
                  items: { type: import_genai.Type.STRING }
                }
              },
              required: ["order"]
            }
          }
        });
        const enrichmentData = JSON.parse(response.text || "{}");
        if (enrichmentData && Array.isArray(enrichmentData.order)) {
          const orderMap = new Map(enrichmentData.order.map((id, index) => [id, index]));
          results.sort((a, b) => {
            const indexA = orderMap.has(a.id) ? orderMap.get(a.id) : 999;
            const indexB = orderMap.has(b.id) ? orderMap.get(b.id) : 999;
            return indexA - indexB;
          });
        }
      } catch (gemError) {
        console.log("Aviso: Filtro inteligente desativado temporariamente. Mantendo ordem natural.");
      }
    }
    if (results.length === 0) {
      const filteredCurated = CURATED_APPS.filter((app2) => {
        const text = `${app2.name} ${app2.description} ${app2.tags.join(" ")}`.toLowerCase();
        return text.includes(searchQueryInput.toLowerCase());
      });
      if (filteredCurated.length > 0) {
        results = filteredCurated;
      } else {
        try {
          const ai = getGeminiClient(customKey);
          const generationPrompt = `
            O usu\xE1rio buscou no GitHub por: "${searchQueryInput}". Nenhuma aplica\xE7\xE3o real foi retornada da busca ou houve limites de conex\xE3o.
            Para que o usu\xE1rio tenha uma experi\xEAncia fant\xE1stica de simula\xE7\xE3o em tempo real, crie exatamente 3 aplica\xE7\xF5es web que o usu\xE1rio descreveu ou que t\xEAm as caracter\xEDsticas desejadas.
            Preencha todos os campos do JSON de forma criativa e hiper-realista, simulando reposit\xF3rios reais em portugu\xEAs brasileiro.
            Siga este padr\xE3o JSON exato:
            {
              "apps": [
                {
                  "id": "gen-1",
                  "name": "Nome Bonito em Portugu\xEAs",
                  "owner": "nome-autor",
                  "description": "Explica\xE7\xE3o detalhada de recursos da aplica\xE7\xE3o",
                  "stars": 340,
                  "forks": 52,
                  "tags": ["HTML5", "CSS3", "JavaScript", "Categoria"],
                  "repoUrl": "https://github.com/autor/nome-repositorio",
                  "demoUrl": "https://autor.github.io/nome-repositorio"
                }
              ]
            }
          `;
          const response = await ai.models.generateContent({
            model: "gemini-3.5-flash",
            contents: generationPrompt,
            config: {
              responseMimeType: "application/json",
              responseSchema: {
                type: import_genai.Type.OBJECT,
                properties: {
                  apps: {
                    type: import_genai.Type.ARRAY,
                    items: {
                      type: import_genai.Type.OBJECT,
                      properties: {
                        id: { type: import_genai.Type.STRING },
                        name: { type: import_genai.Type.STRING },
                        owner: { type: import_genai.Type.STRING },
                        description: { type: import_genai.Type.STRING },
                        stars: { type: import_genai.Type.NUMBER },
                        forks: { type: import_genai.Type.NUMBER },
                        tags: { type: import_genai.Type.ARRAY, items: { type: import_genai.Type.STRING } },
                        repoUrl: { type: import_genai.Type.STRING },
                        demoUrl: { type: import_genai.Type.STRING }
                      },
                      required: ["id", "name", "owner", "description", "stars", "forks", "tags", "repoUrl", "demoUrl"]
                    }
                  }
                },
                required: ["apps"]
              }
            }
          });
          const genData = JSON.parse(response.text || "{}");
          if (genData && genData.apps) {
            results = genData.apps;
          } else {
            results = CURATED_APPS;
          }
        } catch (genErr) {
          console.log("Aviso: Falha na geracao dinamica de cartas com IA, usando a lista curada padrao como alternativa.");
          results = CURATED_APPS;
        }
      }
    }
    let githubUsers = [];
    if (searchQueryInput) {
      try {
        console.log(`Buscando usu\xE1rios no GitHub correspondentes a: ${searchQueryInput}`);
        const userRes = await fetch(`https://api.github.com/search/users?q=${encodeURIComponent(searchQueryInput)}&per_page=6`, {
          headers: { "User-Agent": "WebAppRefinerChatIDE" }
        });
        if (userRes.ok) {
          const userData = await userRes.json();
          if (userData && userData.items) {
            githubUsers = userData.items.map((u) => ({
              id: `usr-${u.id}`,
              username: u.login,
              avatarUrl: u.avatar_url,
              htmlUrl: u.html_url,
              bio: `Desenvolvedor focado em ${searchQueryInput}`
            }));
          }
        }
      } catch (err) {
        console.warn("Falha ao buscar usu\xE1rios no GitHub API:", err.message);
      }
    }
    const resultsUsers = results.map((r) => {
      const username = r.owner || "desconhecido";
      const avatarUrl = r.ownerAvatar || `https://api.dicebear.com/7.x/identicon/svg?seed=${username}`;
      const htmlUrl = r.repoUrl ? r.repoUrl.split("/").slice(0, 4).join("/") : `https://github.com/${username}`;
      return {
        id: `usr-owner-${username}`,
        username,
        avatarUrl,
        htmlUrl,
        bio: `Criador de "${r.name}"`
      };
    });
    const userMap = /* @__PURE__ */ new Map();
    resultsUsers.forEach((u) => userMap.set(u.username.toLowerCase(), u));
    githubUsers.forEach((u) => userMap.set(u.username.toLowerCase(), u));
    const mergedUsers = Array.from(userMap.values()).slice(0, 8);
    return res.json({ results, users: mergedUsers });
  } catch (err) {
    console.error("Erro na rota de busca:", err);
    return res.status(500).json({ error: err.message, results: CURATED_APPS });
  }
});
async function fetchGitHubRepoFiles(repoUrl, demoUrl) {
  if (!repoUrl) return null;
  const match = repoUrl.match(/github\.com\/([^\/]+)\/([^\/]+)/);
  if (!match) return null;
  const owner = match[1];
  const repoName = match[2].replace(/\.git$/, "");
  const branches = ["main", "master"];
  let treeData = null;
  let activeBranch = "main";
  const importErrors = [];
  const gitHeaders = {
    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/115.0.0.0 Safari/537.36",
    "Accept": "application/vnd.github.v3+json"
  };
  if (process.env.GITHUB_TOKEN) {
    gitHeaders["Authorization"] = `token ${process.env.GITHUB_TOKEN}`;
  } else if (process.env.GH_TOKEN) {
    gitHeaders["Authorization"] = `token ${process.env.GH_TOKEN}`;
  }
  for (const branch of branches) {
    try {
      const treeRes = await fetch(`https://api.github.com/repos/${owner}/${repoName}/git/trees/${branch}?recursive=1`, {
        headers: gitHeaders
      });
      if (treeRes.ok) {
        treeData = await treeRes.json();
        activeBranch = branch;
        console.log(`Sucesso ao carregar a \xE1rvore Git do reposit\xF3rio para a branch: ${branch}`);
        break;
      }
    } catch (e) {
      console.warn(`Falha na \xE1rvore da branch ${branch}:`, e);
    }
  }
  const EXCLUDED_DIRS = ["node_modules", ".git", ".github", "vendor", "bower_components", "cypress", "tests", "test", "dist", "build", "out"];
  const EXCLUDED_FILES = [
    "package.json",
    "package-lock.json",
    "yarn.lock",
    "pnpm-lock.yaml",
    "tsconfig.json",
    "vite.config.ts",
    "vite.config.js",
    "tailwind.config.js",
    "postcss.config.js",
    "webpack.config.js",
    "eslint.config.js",
    "tsconfig.node.json",
    "readme.md",
    "license"
  ];
  const isExcluded = (path2) => {
    const parts = path2.toLowerCase().split("/");
    if (parts.some((p) => EXCLUDED_DIRS.includes(p))) return true;
    const fileName = parts[parts.length - 1];
    if (EXCLUDED_FILES.includes(fileName) || fileName.endsWith(".md") || fileName.endsWith(".json")) return true;
    return false;
  };
  const baseRelativeResolve = (fromFile, targetFile) => {
    let clean = decodeURIComponent(targetFile).trim();
    clean = clean.replace(/^\.\//, "");
    if (clean.startsWith("http://") || clean.startsWith("https://") || clean.startsWith("//") || clean.startsWith("data:")) {
      return null;
    }
    const parts = fromFile.split("/");
    parts.pop();
    const targetParts = clean.split("/");
    for (const t of targetParts) {
      if (t === ".") {
      } else if (t === "..") {
        parts.pop();
      } else if (t) {
        parts.push(t);
      }
    }
    return parts.join("/");
  };
  const tryFetchFile = async (filePath, sha) => {
    let content = "";
    let loaded = false;
    let errorReason = "";
    if (sha) {
      try {
        const blobUrl = `https://api.github.com/repos/${owner}/${repoName}/git/blobs/${sha}`;
        const blobRes = await fetch(blobUrl, { headers: gitHeaders });
        if (blobRes.ok) {
          const blobData = await blobRes.json();
          if (blobData && blobData.content) {
            const encoding = blobData.encoding || "base64";
            const cleanBase64 = blobData.content.replace(/\s/g, "");
            content = Buffer.from(cleanBase64, encoding).toString("utf8");
            loaded = true;
          } else {
            errorReason = `Resposta de blob vazia na API Blobs.`;
          }
        } else {
          errorReason = `Erro HTTP ${blobRes.status} (${blobRes.statusText}) ao obter blob pelo SHA.`;
        }
      } catch (err) {
        errorReason = `Falha na conexao da API Blobs: ${err.message || err}`;
      }
    }
    if (!loaded) {
      try {
        const rawUrl = `https://raw.githubusercontent.com/${owner}/${repoName}/${activeBranch}/${filePath}`;
        const res = await fetch(rawUrl);
        if (res.ok) {
          content = await res.text();
          loaded = true;
        } else {
          const mainReason = `Erro HTTP ${res.status} (${res.statusText}) ao acessar a URL de c\xF3digo bruta.`;
          errorReason = errorReason ? `${errorReason} Fallback: ${mainReason}` : mainReason;
        }
      } catch (err) {
        const fetchErr = `Erro de rede ao baixar URL bruta: ${err.message || err}`;
        errorReason = errorReason ? `${errorReason} Fallback: ${fetchErr}` : fetchErr;
      }
    }
    return { content, success: loaded, reason: errorReason };
  };
  const dynamicFilesList = [];
  if (treeData && Array.isArray(treeData.tree)) {
    const filesList = treeData.tree.filter((node) => node.type === "blob" && !isExcluded(node.path));
    const htmlFiles = filesList.filter((f) => f.path.toLowerCase().endsWith(".html"));
    const cssFiles = filesList.filter((f) => f.path.toLowerCase().endsWith(".css"));
    const jsFiles = filesList.filter((f) => {
      const lower = f.path.toLowerCase();
      return lower.endsWith(".js") || lower.endsWith(".ts") || lower.endsWith(".jsx") || lower.endsWith(".tsx");
    });
    const filesToFetch = [];
    for (const h of htmlFiles.slice(0, 100)) filesToFetch.push({ path: h.path, type: "html", size: h.size, sha: h.sha });
    for (const c of cssFiles.slice(0, 100)) filesToFetch.push({ path: c.path, type: "css", size: c.size, sha: c.sha });
    for (const j of jsFiles.slice(0, 150)) filesToFetch.push({ path: j.path, type: "js", size: j.size, sha: j.sha });
    const fetchPromises = filesToFetch.map(async (fileToFetch) => {
      try {
        if (fileToFetch.size && fileToFetch.size > 22e5) {
          importErrors.push({
            path: fileToFetch.path,
            reason: `Arquivo ignorado por exceder o limite maximo de tamanho permitido (${(fileToFetch.size / 1024).toFixed(1)} KB > 2200 KB).`
          });
          return;
        }
        const res = await tryFetchFile(fileToFetch.path, fileToFetch.sha);
        if (res.success) {
          dynamicFilesList.push({
            path: fileToFetch.path,
            name: fileToFetch.path.split("/").pop() || fileToFetch.path,
            content: res.content,
            type: fileToFetch.type
          });
        } else {
          importErrors.push({
            path: fileToFetch.path,
            reason: res.reason || "Falha geral ao obter o conteudo do arquivo."
          });
        }
      } catch (err) {
        importErrors.push({
          path: fileToFetch.path,
          reason: `Excecao de rede ao baixar arquivo: ${err.message || err}`
        });
      }
    });
    await Promise.all(fetchPromises);
  } else {
    console.log("Fallback: Iniciando busca inteligente por canais brutos est\xE1ticos...");
    const htmlPathsFallback = [
      "index.html",
      "public/index.html",
      "src/index.html",
      "docs/index.html",
      "demo/index.html",
      "dist/index.html"
    ];
    for (const branch of branches) {
      for (const htmlPath of htmlPathsFallback) {
        const url = `https://raw.githubusercontent.com/${owner}/${repoName}/${branch}/${htmlPath}`;
        try {
          const res = await fetch(url);
          if (res.ok) {
            const htmlContent = await res.text();
            activeBranch = branch;
            const baseDirIndex = htmlPath.lastIndexOf("/");
            const baseDir = baseDirIndex !== -1 ? htmlPath.substring(0, baseDirIndex + 1) : "";
            const activeResolve = (relPath) => {
              let clean = decodeURIComponent(relPath).trim();
              clean = clean.replace(/^\.\//, "");
              if (baseDir) {
                const base = baseDir.endsWith("/") ? baseDir : baseDir + "/";
                return clean.startsWith("/") ? base + clean.slice(1) : base + clean;
              }
              return clean;
            };
            const cssPathsToTry = /* @__PURE__ */ new Set();
            const jsPathsToTry = /* @__PURE__ */ new Set();
            const htmlPathsToTry = /* @__PURE__ */ new Set();
            const linkRegex = /<link\b[^>]*\bhref\s*=\s*["']([^"']+)["']/gi;
            let m;
            while ((m = linkRegex.exec(htmlContent)) !== null) {
              const href = m[1];
              const cleanHref = href.split(/[?#]/)[0];
              if (cleanHref.toLowerCase().endsWith(".css") && !href.startsWith("http") && !href.startsWith("//")) {
                cssPathsToTry.add(activeResolve(cleanHref));
              }
            }
            const scriptRegex = /<script\b[^>]*\bsrc\s*=\s*["']([^"']+)["']/gi;
            while ((m = scriptRegex.exec(htmlContent)) !== null) {
              const src = m[1];
              const cleanSrc = src.split(/[?#]/)[0];
              const lowerSrc = cleanSrc.toLowerCase();
              if ((lowerSrc.endsWith(".js") || lowerSrc.endsWith(".ts") || lowerSrc.endsWith(".jsx") || lowerSrc.endsWith(".tsx")) && !src.startsWith("http") && !src.startsWith("//")) {
                jsPathsToTry.add(activeResolve(cleanSrc));
              }
            }
            const aAndIframeRegex = /<(?:a|iframe)\b[^>]*\b(?:href|src)\s*=\s*["']([^"']+)["']/gi;
            while ((m = aAndIframeRegex.exec(htmlContent)) !== null) {
              const pathStr = m[1];
              const cleanPath = pathStr.split(/[?#]/)[0];
              if (cleanPath.toLowerCase().endsWith(".html") && !pathStr.startsWith("http") && !pathStr.startsWith("//") && !pathStr.startsWith("#")) {
                htmlPathsToTry.add(activeResolve(cleanPath));
              }
            }
            const fallbacksCss = ["style.css", "styles.css", "index.css", "css/style.css"];
            for (const f of fallbacksCss) cssPathsToTry.add(activeResolve(f));
            const fallbacksJs = ["script.js", "index.js", "app.js", "main.js", "js/script.js", "src/index.js"];
            for (const f of fallbacksJs) jsPathsToTry.add(activeResolve(f));
            dynamicFilesList.push({
              path: htmlPath,
              name: htmlPath.split("/").pop() || "index.html",
              content: htmlContent,
              type: "html"
            });
            const fallbackPromises = [];
            for (const cssPath of Array.from(cssPathsToTry)) {
              fallbackPromises.push(
                tryFetchFile(cssPath).then((resp) => {
                  if (resp.success) {
                    if (!dynamicFilesList.some((f) => f.path === cssPath)) {
                      dynamicFilesList.push({
                        path: cssPath,
                        name: cssPath.split("/").pop() || cssPath,
                        content: resp.content,
                        type: "css"
                      });
                    }
                  } else if (!fallbacksCss.includes(cssPath)) {
                    importErrors.push({
                      path: cssPath,
                      reason: resp.reason || "Erro ao obter folha de estilo."
                    });
                  }
                })
              );
            }
            for (const jsPath of Array.from(jsPathsToTry)) {
              fallbackPromises.push(
                tryFetchFile(jsPath).then((resp) => {
                  if (resp.success) {
                    if (!dynamicFilesList.some((f) => f.path === jsPath)) {
                      dynamicFilesList.push({
                        path: jsPath,
                        name: jsPath.split("/").pop() || jsPath,
                        content: resp.content,
                        type: "js"
                      });
                    }
                  } else if (!fallbacksJs.includes(jsPath)) {
                    importErrors.push({
                      path: jsPath,
                      reason: resp.reason || "Erro ao obter arquivo script."
                    });
                  }
                })
              );
            }
            for (const subHtml of Array.from(htmlPathsToTry)) {
              fallbackPromises.push(
                tryFetchFile(subHtml).then((resp) => {
                  if (resp.success) {
                    if (!dynamicFilesList.some((f) => f.path === subHtml)) {
                      dynamicFilesList.push({
                        path: subHtml,
                        name: subHtml.split("/").pop() || subHtml,
                        content: resp.content,
                        type: "html"
                      });
                    }
                  } else {
                    importErrors.push({
                      path: subHtml,
                      reason: resp.reason || "Erro ao obter outro arquivo HTML."
                    });
                  }
                })
              );
            }
            await Promise.all(fallbackPromises);
            break;
          }
        } catch (cssErr) {
          console.warn("Erro ao ler fallback HTML do branch:", cssErr);
        }
      }
      if (dynamicFilesList.length > 0) break;
    }
  }
  if (dynamicFilesList.length > 0) {
    const resolvedPathsToTry = /* @__PURE__ */ new Set();
    const maxFilesCount = 180;
    for (const item of [...dynamicFilesList]) {
      if (item.type === "html") {
        const htmlRegex = /<(?:a|iframe|embed)\b[^>]*\b(?:href|src)\s*=\s*["']([^"']+)["']/gi;
        let m;
        while ((m = htmlRegex.exec(item.content)) !== null) {
          const rawRef = m[1];
          const cleanRef = rawRef.split(/[?#]/)[0].trim();
          if (!rawRef.startsWith("http") && !rawRef.startsWith("//") && !rawRef.startsWith("#") && !rawRef.startsWith("mailto:") && !rawRef.startsWith("tel:")) {
            const resolved = baseRelativeResolve(item.path, cleanRef);
            if (resolved && !dynamicFilesList.some((d) => d.path === resolved)) {
              let resolvedType = "html";
              if (cleanRef.endsWith(".css")) resolvedType = "css";
              else if (cleanRef.endsWith(".js") || cleanRef.endsWith(".ts")) resolvedType = "js";
              resolvedPathsToTry.add({ path: resolved, type: resolvedType });
            }
          }
        }
      } else if (item.type === "js") {
        const jsRefRegex = /['"](\.\.?\/[^\s'"]+\.(?:js|ts|css|html))['"]/gi;
        let m;
        while ((m = jsRefRegex.exec(item.content)) !== null) {
          const rawRef = m[1];
          const cleanRef = rawRef.split(/[?#]/)[0].trim();
          const resolved = baseRelativeResolve(item.path, cleanRef);
          if (resolved && !dynamicFilesList.some((d) => d.path === resolved)) {
            let t = "js";
            if (cleanRef.endsWith(".css")) t = "css";
            else if (cleanRef.endsWith(".html")) t = "html";
            resolvedPathsToTry.add({ path: resolved, type: t });
          }
        }
        const importRegex = /import\s+(?:[^'"]*from\s+)?['"]([^'"]+)['"]/gi;
        while ((m = importRegex.exec(item.content)) !== null) {
          const rawRef = m[1];
          const cleanRef = rawRef.split(/[?#]/)[0].trim();
          if (cleanRef.startsWith("./") || cleanRef.startsWith("../")) {
            const resolved = baseRelativeResolve(item.path, cleanRef);
            if (resolved && !dynamicFilesList.some((d) => d.path === resolved)) {
              let t = "js";
              if (cleanRef.endsWith(".css")) t = "css";
              else if (cleanRef.endsWith(".html")) t = "html";
              resolvedPathsToTry.add({ path: resolved, type: t });
            }
          }
        }
      }
    }
    if (resolvedPathsToTry.size > 0 && dynamicFilesList.length < maxFilesCount) {
      const transPromises = [];
      const uniques = Array.from(resolvedPathsToTry);
      for (const entry of uniques) {
        if (dynamicFilesList.length >= maxFilesCount) break;
        if (dynamicFilesList.some((d) => d.path === entry.path)) continue;
        let sha;
        if (treeData && Array.isArray(treeData.tree)) {
          const matched = treeData.tree.find((node) => node.path === entry.path || node.path === "./" + entry.path);
          if (matched) sha = matched.sha;
        }
        transPromises.push(
          tryFetchFile(entry.path, sha).then((res) => {
            if (res.success) {
              dynamicFilesList.push({
                path: entry.path,
                name: entry.path.split("/").pop() || entry.path,
                content: res.content,
                type: entry.type
              });
            } else {
              importErrors.push({
                path: entry.path,
                reason: res.reason || "Erro ao carregar dependencia declarada de forma indireta por outro JS ou HTML."
              });
            }
          })
        );
      }
      await Promise.all(transPromises);
    }
  }
  if (dynamicFilesList.length > 0) {
    const bestHtml = dynamicFilesList.find((f) => f.type === "html" && f.name.toLowerCase() === "index.html") || dynamicFilesList.find((f) => f.type === "html");
    const htmlContent = bestHtml ? bestHtml.content : "";
    const cssContent = dynamicFilesList.filter((f) => f.type === "css").map((f) => `
/* --- CSS: ${f.path} --- */
${f.content}
`).join("");
    const jsContent = dynamicFilesList.filter((f) => f.type === "js").map((f) => `
// --- JS: ${f.path} ---
${f.content}
`).join("");
    return {
      html: htmlContent,
      css: cssContent,
      js: jsContent,
      dynamicFiles: dynamicFilesList,
      importErrors
    };
  }
  if (demoUrl && (demoUrl.includes("github.io") || demoUrl.includes("vercel.app") || demoUrl.includes("netlify.app"))) {
    try {
      console.log(`Tentando obter HTML diretamente da URL de demonstra\xE7\xE3o hospedada: ${demoUrl}`);
      const res = await fetch(demoUrl);
      if (res.ok) {
        const text = await res.text();
        if (text && text.toLowerCase().includes("<html")) {
          return {
            html: text,
            css: "",
            js: "",
            dynamicFiles: [
              { path: "index.html", name: "index.html", content: text, type: "html" }
            ],
            importErrors
          };
        }
      }
    } catch (demoErr) {
      console.warn(`Falha na capta\xE7\xE3o direta da URL de demo:`, demoErr);
    }
  }
  return null;
}
app.post("/api/load-files", async (req, res) => {
  const { app: selectedApp, customKey } = req.body;
  if (!selectedApp) {
    return res.status(400).json({ error: "Nenhuma aplica\xE7\xE3o especificada." });
  }
  const foundCurated = CURATED_APPS.find((c) => c.id === selectedApp.id);
  if (foundCurated && foundCurated.files) {
    return res.json({ files: foundCurated.files });
  }
  if (selectedApp.repoUrl) {
    console.log(`Tentando obter arquivos reais do reposit\xF3rio GitHub correspondente: ${selectedApp.repoUrl}`);
    const liveFiles = await fetchGitHubRepoFiles(selectedApp.repoUrl, selectedApp.demoUrl);
    if (liveFiles && liveFiles.html) {
      console.log(`Muito bem! Arquivos reais de ${selectedApp.repoUrl} carregados com sucesso.`);
      return res.json({ files: liveFiles });
    }
  }
  try {
    const ai = getGeminiClient(customKey);
    console.log(`Gerando c\xF3digos estruturados iniciais para aplica\xE7\xE3o: ${selectedApp.name}`);
    const sysInstruct = `Voc\xEA \xE9 um Engenheiro de Software S\xEAnior especialista em HTML, CSS moderno com Tailwind CSS e JavaScript puro (Vanilla JS).
Voc\xEA criar\xE1 uma \xFAnica aplica\xE7\xE3o web incrivelmente polida, 100% responsiva, moderna e interativa que represente a descri\xE7\xE3o do aplicativo GitHub selecionado.
Voc\xEA DEVE retornar o c\xF3digo estruturado em tr\xEAs arquivos separados reunidos em um objeto JSON (html, css, js).
O HTML DEVE SEMPRE importar o Tailwind CSS CDN em sua tag <head> para que o design funcione perfeitamente. Utilize componentes com id, classes Tailwind limpas e um visual visualmente estonteante com cores ricas (por exemplo, slate-950, indigo, emerald, amber, etc.).`;
    const modelPrompt = `
      Crie o c\xF3digo completo para o aplicativo:
      Nome: "${selectedApp.name}"
      Criador: "${selectedApp.owner}"
      Descri\xE7\xE3o: "${selectedApp.description}"
      Tags: ${JSON.stringify(selectedApp.tags)}
      
      Retorne os c\xF3digos exatos no formato JSON contendo "html", "css" e "js".
    `;
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: modelPrompt,
      config: {
        systemInstruction: sysInstruct,
        responseMimeType: "application/json",
        responseSchema: {
          type: import_genai.Type.OBJECT,
          properties: {
            html: { type: import_genai.Type.STRING, description: "C\xF3digo completo HTML5 iniciando com <!DOCTYPE html>" },
            css: { type: import_genai.Type.STRING, description: "Declara\xE7\xF5es ou utilit\xE1rios CSS3 adicionais" },
            js: { type: import_genai.Type.STRING, description: "Comportamento interativo JavaScript completo" }
          },
          required: ["html", "css", "js"]
        }
      }
    });
    const parsedResponse = JSON.parse(response.text || "{}");
    return res.json({ files: parsedResponse });
  } catch (err) {
    console.log("Aviso: Falha ao gerar codigos bases via Gemini, usando template estatico alternativo.");
    return res.json({
      files: {
        html: `<!DOCTYPE html>
<html lang="pt-BR">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${selectedApp.name}</title>
    <script src="https://cdn.tailwindcss.com"></script>
</head>
<body class="bg-slate-950 text-slate-100 min-h-screen flex flex-col justify-center items-center p-6 text-center">
    <div class="max-w-md w-full border border-slate-800 bg-slate-900 rounded-3xl p-8 shadow-xl">
        <h1 class="text-3xl font-bold text-amber-500 mb-2">${selectedApp.name}</h1>
        <p class="text-sm text-slate-400 mb-6">${selectedApp.description}</p>
        <div class="bg-slate-950 p-4 rounded-xl border border-slate-800 mb-6">
            <span class="text-xs text-slate-500 block mb-2 font-mono">Status da Gera\xE7\xE3o</span>
            <div class="text-emerald-400 font-bold flex items-center justify-center gap-2">
                <span class="relative flex h-3 w-3">
                    <span class="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                    <span class="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
                </span>
                Pronto para Edi\xE7\xE3o
            </div>
        </div>
        <button onclick="alert('Seja bem vindo \xE0 edi\xE7\xE3o interactiva!')" class="bg-amber-500 hover:bg-amber-600 text-slate-950 font-semibold px-6 py-3 rounded-xl w-full transition">
            Iniciar Intera\xE7\xF5es
        </button>
    </div>
</body>
</html>`,
        css: "",
        js: ""
      }
    });
  }
});
app.post("/api/refine", async (req, res) => {
  const { currentFiles, message, conversationHistory, customKey } = req.body;
  if (!currentFiles || !message) {
    return res.status(400).json({ error: "Arquivos e mensagem s\xE3o mandat\xF3rios." });
  }
  try {
    const ai = getGeminiClient(customKey);
    console.log(`Iniciando refinamento interativo de c\xF3digo com prompt: "${message}"`);
    const systemInstruction = `Voc\xEA \xE9 um Engenheiro de Software e Designer de Produtos S\xEAnior especializado em Interfaces Interativas e Prototipa\xE7\xE3o R\xE1pida.
Voc\xEA atua como um assistente de chatbot que ajuda a editar e refinar o c\xF3digo de aplica\xE7\xF5es web baseadas em arquivos simples (HTML, CSS e JS).
O usu\xE1rio solicitar\xE1 melhorias est\xE9ticas, novas fun\xE7\xF5es, corre\xE7\xF5es, ajustes de layout ou gamifica\xE7\xF5es de interface.

Sua tarefa \xE9 modificar o c\xF3digo atual (html, css, js) correspondente ao pedido do usu\xE1rio de forma completa, preservando as funcionalidades existentes, e escrever uma mensagem simp\xE1tica em Portugu\xEAs do Brasil explicando as modifica\xE7\xF5es que voc\xEA realizou de maneira clara e envolvente.

REGRAS CR\xCDTICAS:
1. Sempre garanta que o c\xF3digo HTML inclua a CDN do Tailwind CSS para que a visualiza\xE7\xE3o seja fant\xE1stica.
2. N\xE3o omita c\xF3digo ou retorne marcadores de posi\xE7\xE3o como "// restante do c\xF3digo igual anterior". Reescreva os blocos de c\xF3digo completos.
3. N\xE3o use importa\xE7\xF5es ou recursos de frameworks pesados de backend. Tudo deve rodar perfeitamente em um navegador web puro (Vanilla JS).
4. Forne\xE7a a explica\xE7\xE3o ("explanation") estritamente em Portugu\xEAs do Brasil.`;
    const formattedHistory = (conversationHistory || []).map((msg) => ({
      role: msg.role === "assistant" ? "model" : "user",
      parts: [{ text: msg.text }]
    }));
    const hasDynamic = currentFiles.dynamicFiles && Array.isArray(currentFiles.dynamicFiles) && currentFiles.dynamicFiles.length > 0;
    let refinementPrompt = "";
    let schemaConfig = {};
    if (hasDynamic) {
      const filesFormatted = currentFiles.dynamicFiles.map((f) => {
        return `=== ARQUIVO: ${f.path} (Tipo: ${f.type}) ===
${f.content}`;
      }).join("\n\n");
      refinementPrompt = `
        A aplica\xE7\xE3o possui m\xFAltiplos arquivos organizados em subpastas e estrutura de diret\xF3rios do reposit\xF3rio.
        
        C\xD3DIGOS E ARQUIVOS ATUAIS DA APLICA\xC7\xC3O:
        ${filesFormatted}
        
        PEDIDO DO USU\xC1RIO PARA REFINAR A VALORIZA\xC7\xC3O:
        "${message}"
        
        Examine o hist\xF3rico e fa\xE7a as atualiza\xE7\xF5es necess\xE1rias nos c\xF3digos dos arquivos relevantes.
        Retorne a lista completa de arquivos com suas respectivas modifica\xE7\xF5es. N\xE3o remova nenhum arquivo necess\xE1rio e reescreva todo o conte\xFAdo de forma \xEDntegra.
        
        Siga exatamente o formato JSON abaixo para retorno:
        {
          "dynamicFiles": [
            {
              "path": "caminho/do/arquivo",
              "name": "nome_do_arquivo",
              "content": "conte\xFAdo completo atualizado",
              "type": "html" ou "css" ou "js"
            }
          ],
          "explanation": "Mensagem simp\xE1tica resumindo o que voc\xEA modificou, em portugu\xEAs."
        }
      `;
      schemaConfig = {
        type: import_genai.Type.OBJECT,
        properties: {
          dynamicFiles: {
            type: import_genai.Type.ARRAY,
            items: {
              type: import_genai.Type.OBJECT,
              properties: {
                path: { type: import_genai.Type.STRING },
                name: { type: import_genai.Type.STRING },
                content: { type: import_genai.Type.STRING },
                type: { type: import_genai.Type.STRING }
              },
              required: ["path", "name", "content", "type"]
            }
          },
          explanation: { type: import_genai.Type.STRING }
        },
        required: ["dynamicFiles", "explanation"]
      };
    } else {
      refinementPrompt = `
        C\xD3DIGOS ATUAIS DA APLICA\xC7\xC3O:
        
        === index.html ===
        ${currentFiles.html}
        
        === styles.css ===
        ${currentFiles.css}
        
        === script.js ===
        ${currentFiles.js}
        
        PEDIDO DO USU\xC1RIO PARA REFINAR A VALORIZA\xC7\xC3O:
        "${message}"
        
        Examine o hist\xF3rico e fa\xE7a as atualiza\xE7\xF5es necess\xE1rias.
        Siga exatamente o formato JSON abaixo para retorno:
        {
          "html": "O c\xF3digo HTML5 completo atualizado",
          "css": "O c\xF3digo CSS3 completo atualizado",
          "js": "O c\xF3digo JavaScript completo atualizado",
          "explanation": "Mensagem simp\xE1tica resumindo o que voc\xEA modificou, em portugu\xEAs."
        }
      `;
      schemaConfig = {
        type: import_genai.Type.OBJECT,
        properties: {
          html: { type: import_genai.Type.STRING },
          css: { type: import_genai.Type.STRING },
          js: { type: import_genai.Type.STRING },
          explanation: { type: import_genai.Type.STRING }
        },
        required: ["html", "css", "js", "explanation"]
      };
    }
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: [
        ...formattedHistory,
        { role: "user", parts: [{ text: refinementPrompt }] }
      ],
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema: schemaConfig
      }
    });
    const parsedResponse = JSON.parse(response.text || "{}");
    if (hasDynamic && parsedResponse.dynamicFiles) {
      const normalizedFiles = parsedResponse.dynamicFiles.map((f) => {
        let normalizedType = "js";
        const lowerType = String(f.type || "").toLowerCase();
        if (lowerType.includes("html")) normalizedType = "html";
        else if (lowerType.includes("css")) normalizedType = "css";
        else normalizedType = "js";
        return {
          path: f.path || "",
          name: f.name || f.path.split("/").pop() || "",
          content: f.content || "",
          type: normalizedType
        };
      });
      const bestHtml = normalizedFiles.find((f) => f.type === "html" && f.name.toLowerCase() === "index.html") || normalizedFiles.find((f) => f.type === "html");
      const htmlContent = bestHtml ? bestHtml.content : "";
      const cssContent = normalizedFiles.filter((f) => f.type === "css").map((f) => f.content).join("\n\n");
      const jsContent = normalizedFiles.filter((f) => f.type === "js").map((f) => f.content).join("\n\n");
      return res.json({
        html: htmlContent,
        css: cssContent,
        js: jsContent,
        dynamicFiles: normalizedFiles,
        explanation: parsedResponse.explanation
      });
    } else {
      return res.json({
        html: parsedResponse.html || "",
        css: parsedResponse.css || "",
        js: parsedResponse.js || "",
        explanation: parsedResponse.explanation
      });
    }
  } catch (err) {
    console.log("Aviso: Falha de processamento no ChatIDE de Refinamento.");
    const rawMsg = err && err.message ? String(err.message) : "";
    const isServiceUnavailable = rawMsg.includes("503") || rawMsg.includes("demand") || rawMsg.includes("UNAVAILABLE");
    const friendlyMsg = isServiceUnavailable ? "O modelo de IA do Gemini est\xE1 temporariamente sob alt\xEDssima demanda ou indispon\xEDvel devido a picos de tr\xE1fego. Por favor, tente novamente em alguns instantes." : "N\xE3o foi poss\xEDvel realizar o refinamento das intera\xE7\xF5es com IA agora. Por favor, revise o c\xF3digo ou tente novamente.";
    return res.status(500).json({ error: friendlyMsg });
  }
});
app.post("/api/validate-key", async (req, res) => {
  const { key } = req.body;
  if (!key) {
    return res.status(400).json({ valid: false, message: "A chave n\xE3o foi fornecida." });
  }
  try {
    const ai = new import_genai.GoogleGenAI({
      apiKey: key,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build"
        }
      }
    });
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: "Hi",
      config: {
        maxOutputTokens: 5
      }
    });
    if (response && response.text) {
      return res.json({ valid: true, message: "Chave validada com sucesso!" });
    } else {
      return res.json({ valid: false, message: "Resposta em branco do servidor." });
    }
  } catch (err) {
    console.error("Valida\xE7\xE3o de chave falhou:", err);
    return res.json({ valid: false, message: err.message || "Erro desconhecido ao validar a chave." });
  }
});
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await (0, import_vite.createServer)({
      server: { middlewareMode: true },
      appType: "spa"
    });
    app.use(vite.middlewares);
  } else {
    const distPath = import_path.default.join(process.cwd(), "dist");
    app.use(import_express.default.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(import_path.default.join(distPath, "index.html"));
    });
  }
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[OK] Server listening smoothly on http://localhost:${PORT}`);
  });
}
startServer();
//# sourceMappingURL=server.cjs.map
