import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Brain, Search, Eye, Mic, Cpu, Zap, ChevronRight, Server, Layers } from 'lucide-react';
import { hardwareService } from '../services/hardware.service';
import { useCountUp, useInView } from '../hooks/useCountUp';

const HARDWARE_CATEGORIES = [
  {
    key: 'Mini PC',
    label: 'Mini PC',
    desc: 'Baseline de alto desempenho para comparação com SBCs',
    color: 'from-violet-500 to-purple-700',
    icon: <Server size={26} />,
  },
  {
    key: 'SBC',
    label: 'Single-Board Computers',
    desc: 'Computadores de placa única compactos para IA embarcada',
    color: 'from-cyan-500 to-blue-600',
    icon: <Cpu size={26} />,
  },
  {
    key: 'MCU',
    label: 'Microcontroladores',
    desc: 'Dispositivos ultra-eficientes para TinyML no edge',
    color: 'from-emerald-500 to-teal-600',
    icon: <Zap size={26} />,
  },
  {
    key: 'Acelerador',
    label: 'Aceleradores Externos',
    desc: 'Módulos NPU/TPU para potencializar SBCs e Mini PCs',
    color: 'from-orange-500 to-amber-600',
    icon: <Layers size={26} />,
  },
];

const HOW_IT_WORKS = [
  {
    step: '01',
    title: 'Descreva seu Caso de Uso',
    desc: 'Informe o domínio (visão, áudio, linguagem), orçamento e requisitos de consumo energético.',
    color: 'text-cyan-500',
  },
  {
    step: '02',
    title: 'Compare Especificações',
    desc: 'Analise CPU, RAM, NPU TOPS e consumo lado a lado no comparador interativo.',
    color: 'text-violet-500',
  },
  {
    step: '03',
    title: 'Escolha com Confiança',
    desc: 'Acesse fichas técnicas completas, frameworks suportados e indicações de uso real.',
    color: 'text-emerald-500',
  },
];

const AI_DOMAINS = [
  { icon: <Eye size={16} />, label: 'Visão Computacional' },
  { icon: <Mic size={16} />, label: 'Processamento de Áudio' },
  { icon: <Brain size={16} />, label: 'LLMs & SLMs' },
  { icon: <Zap size={16} />, label: 'TinyML' },
];

// Animated stat counter — only starts when in view
function AnimatedStat({ value, label, color }) {
  const [ref, inView] = useInView();
  const numVal = typeof value === 'number' ? value : parseInt(value, 10);
  const count = useCountUp(inView ? numVal : 0, 1400);
  const display = isNaN(numVal) ? value : (inView ? count : 0);

  return (
    <div ref={ref}>
      <div className={`text-4xl md:text-5xl font-black ${color} mb-2 tabular-nums`}>
        {display}
      </div>
      <div className="text-slate-400 text-sm">{label}</div>
    </div>
  );
}

function HomePage() {
  const navigate = useNavigate();
  const [hardwares, setHardwares] = useState([]);

  useEffect(() => {
    hardwareService.getAll()
      .then(r => setHardwares(r.data))
      .catch(() => {});
  }, []);

  const countByCategory = (cat) => hardwares.filter(h => h.categoria === cat).length;
  const withNPU = hardwares.filter(h => h.npu_tops > 0).length;

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">

      {/* ── Hero ── */}
      <div className="relative bg-gradient-to-br from-slate-900 via-slate-800 to-cyan-900 text-white overflow-hidden">
        {/* Grid pattern */}
        <div
          className="absolute inset-0 opacity-[0.04]"
          style={{
            backgroundImage:
              'linear-gradient(rgba(255,255,255,1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,1) 1px, transparent 1px)',
            backgroundSize: '48px 48px',
          }}
        />
        {/* Glow blobs */}
        <div className="absolute top-0 right-1/4 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-1/3 w-64 h-64 bg-violet-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative max-w-6xl mx-auto px-6 py-20 text-center">
          <div className="animate-fade-in">
            <div className="flex justify-center mb-7 animate-scale">
              <img src="/logo.png" alt="CEIA" className="h-24 w-auto drop-shadow-2xl" />
            </div>

            <h1 className="text-4xl md:text-5xl font-black mb-4 leading-tight tracking-tight">
              Seleção Inteligente de Hardware
              <br className="hidden md:block" />
              <span
                className="bg-gradient-to-r from-cyan-400 via-cyan-300 to-violet-400 bg-clip-text text-transparent"
              >
                {' '}para IA Embarcada
              </span>
            </h1>
            <p className="text-base md:text-lg text-slate-300 mb-8 max-w-2xl mx-auto leading-relaxed">
              Encontre o hardware ideal com base em dados reais, especificações técnicas e comparações diretas.
            </p>

            <div className="flex flex-wrap gap-3 justify-center mb-10 animate-fade-in delay-200">
              <button
                onClick={() => navigate('/wizard')}
                className="bg-cyan-500 text-white px-7 py-3 rounded-xl font-semibold hover:bg-cyan-400 transition-all duration-300 hover:scale-105 hover:shadow-lg hover:shadow-cyan-500/40 flex items-center gap-2"
              >
                <Brain size={18} /> Qual Devo Escolher?
              </button>
              <button
                onClick={() => navigate('/catalog')}
                className="bg-white/10 backdrop-blur text-white px-7 py-3 rounded-xl font-semibold hover:bg-white/20 transition-all duration-300 hover:scale-105 flex items-center gap-2 border border-white/20"
              >
                <Search size={18} /> Ver Catálogo Completo
              </button>
            </div>

            {/* Domain pills */}
            <div className="flex flex-wrap gap-2 justify-center animate-fade-in delay-300">
              {AI_DOMAINS.map(d => (
                <span
                  key={d.label}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-full glass-effect text-sm text-slate-200"
                >
                  {d.icon} {d.label}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Wave divider */}
        <div className="absolute bottom-0 left-0 right-0 leading-none">
          <svg viewBox="0 0 1440 48" preserveAspectRatio="none" className="w-full h-12 block" fill="#f8fafc">
            <path d="M0,48 L0,24 C240,0 480,48 720,24 C960,0 1200,48 1440,24 L1440,48 Z" />
          </svg>
        </div>
      </div>

      {/* ── Hardware Categories ── */}
      <div className="max-w-6xl mx-auto px-6 py-16 w-full">
        <div className="text-center mb-10 animate-fade-in">
          <h2 className="text-3xl font-bold text-slate-800 mb-2">Categorias de Hardware</h2>
          <p className="text-slate-500">Explore por tipo de plataforma</p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {HARDWARE_CATEGORIES.map((cat, i) => (
            <div key={cat.key} className={`animate-fade-in delay-${(i + 1) * 100}`}>
              <button
                onClick={() => navigate('/catalog')}
                className="w-full text-left bg-white rounded-2xl p-6 shadow-sm hover:shadow-xl transition-all duration-300 hover:-translate-y-1 border border-slate-100 group flex flex-col h-full"
              >
                <div
                  className={`bg-gradient-to-br ${cat.color} w-12 h-12 rounded-xl flex items-center justify-center text-white mb-4 group-hover:scale-110 transition-transform duration-300 shadow-md`}
                >
                  {cat.icon}
                </div>
                <div className="flex items-start justify-between mb-2">
                  <h3 className="text-base font-bold text-slate-800 group-hover:text-cyan-600 transition-colors leading-tight">
                    {cat.label}
                  </h3>
                  {hardwares.length > 0 && (
                    <span
                      className={`ml-2 text-xs font-bold px-2 py-0.5 rounded-full bg-gradient-to-r ${cat.color} text-white flex-shrink-0`}
                    >
                      {countByCategory(cat.key)}
                    </span>
                  )}
                </div>
                <p className="text-sm text-slate-500 flex-1">{cat.desc}</p>
                <div className="mt-4 flex items-center gap-1 text-xs font-semibold text-cyan-600 group-hover:gap-2 transition-all">
                  Ver hardwares <ChevronRight size={14} />
                </div>
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* ── Como Funciona ── */}
      <div className="bg-white border-y border-slate-100">
        <div className="max-w-6xl mx-auto px-6 py-16">
          <div className="text-center mb-12 animate-fade-in">
            <h2 className="text-3xl font-bold text-slate-800 mb-2">Como Funciona</h2>
            <p className="text-slate-500">Três passos para encontrar o hardware certo</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
            {HOW_IT_WORKS.map((item, i) => (
              <div key={item.step} className={`animate-fade-in delay-${(i + 1) * 100} flex flex-col items-center text-center`}>
                <div className={`text-6xl font-black ${item.color} mb-4 leading-none`}>{item.step}</div>
                <h3 className="text-lg font-bold text-slate-800 mb-2">{item.title}</h3>
                <p className="text-sm text-slate-500 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
          <div className="flex justify-center mt-12 animate-fade-in delay-400">
            <button
              onClick={() => navigate('/wizard')}
              className="bg-gradient-to-r from-cyan-500 to-blue-600 text-white px-8 py-3 rounded-xl font-semibold hover:from-cyan-400 hover:to-blue-500 transition-all duration-300 hover:scale-105 hover:shadow-lg hover:shadow-cyan-500/30 flex items-center gap-2"
            >
              <Brain size={18} /> Começar Agora
            </button>
          </div>
        </div>
      </div>

      {/* ── Stats ── */}
      <div className="bg-gradient-to-br from-slate-800 to-slate-900 py-16">
        <div className="max-w-6xl mx-auto px-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            <AnimatedStat value={hardwares.length || 0} label="Hardwares Catalogados" color="text-cyan-400" />
            <AnimatedStat value={4} label="Categorias de Hardware" color="text-violet-400" />
            <AnimatedStat value={4} label="Domínios de IA Cobertos" color="text-emerald-400" />
            <AnimatedStat value={hardwares.length > 0 ? withNPU : 0} label="Com NPU/TPU Dedicada" color="text-orange-400" />
          </div>
        </div>
      </div>

      {/* ── Footer ── */}
      <footer className="bg-slate-900 text-slate-400 py-10 border-t border-slate-800 mt-auto">
        <div className="max-w-6xl mx-auto px-6">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-3">
              <img src="/logo.png" alt="CEIA" className="h-8 w-auto opacity-70" />
              <div>
                <div className="text-white font-semibold text-sm">CEIA Hardware Selector</div>
                <div className="text-xs text-slate-500">Centro de Excelência em Inteligência Artificial</div>
              </div>
            </div>
            <nav className="flex flex-wrap gap-x-6 gap-y-2 text-sm justify-center">
              {[
                { label: 'Início', path: '/' },
                { label: 'Catálogo', path: '/catalog' },
                { label: 'Comparador', path: '/compare' },
                { label: 'Assistente', path: '/wizard' },
              ].map(link => (
                <button
                  key={link.path}
                  onClick={() => navigate(link.path)}
                  className="hover:text-white transition-colors"
                >
                  {link.label}
                </button>
              ))}
            </nav>
            <div className="text-xs text-slate-600">
              © {new Date().getFullYear()} CEIA. Todos os direitos reservados.
            </div>
          </div>
        </div>
      </footer>

    </div>
  );
}

export default HomePage;
