import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Eye, Mic, Brain, ArrowLeft, Zap, Server, Cpu, Layers,
  Trophy, Medal, Award, RotateCcw, ChevronRight, CheckCircle2,
  BatteryLow, Bolt, Gauge, DollarSign
} from 'lucide-react';
import { hardwareService } from '../services/hardware.service';

/* ─── Step config ──────────────────────────────────────────────── */
const TOTAL_STEPS = 5;

const USE_CASES = [
  {
    value: 'vision',
    label: 'Visão Computacional',
    sub: 'YOLO, detecção de objetos, tracking, segmentação, OCR',
    icon: <Eye size={22} />,
    color: 'from-purple-500 to-indigo-600',
    border: 'border-purple-400',
    bg: 'bg-purple-50',
  },
  {
    value: 'audio',
    label: 'Processamento de Áudio',
    sub: 'Whisper, STT, wake-word, análise de áudio em tempo real',
    icon: <Mic size={22} />,
    color: 'from-blue-500 to-cyan-600',
    border: 'border-blue-400',
    bg: 'bg-blue-50',
  },
  {
    value: 'llm',
    label: 'LLMs & SLMs',
    sub: 'Phi-3, TinyLlama, Gemma 2B — inferência de linguagem',
    icon: <Brain size={22} />,
    color: 'from-indigo-500 to-violet-600',
    border: 'border-indigo-400',
    bg: 'bg-indigo-50',
  },
  {
    value: 'tinyml',
    label: 'TinyML / Ultra Edge',
    sub: 'Classificação leve, anomalias em MCU, consumo mínimo',
    icon: <Zap size={22} />,
    color: 'from-emerald-500 to-teal-600',
    border: 'border-emerald-400',
    bg: 'bg-emerald-50',
  },
  {
    value: 'multi',
    label: 'Multi-domínio',
    sub: 'Preciso combinar visão + áudio ou visão + linguagem',
    icon: <Layers size={22} />,
    color: 'from-orange-500 to-amber-600',
    border: 'border-orange-400',
    bg: 'bg-orange-50',
  },
];

const HW_TYPES = [
  {
    value: 'any',
    label: 'Sem preferência',
    sub: 'Mostre a melhor opção independente de categoria',
    icon: <CheckCircle2 size={20} />,
    color: 'from-slate-500 to-slate-700',
  },
  {
    value: 'SBC',
    label: 'SBC — Placa única',
    sub: 'Raspberry Pi, Jetson Orin, Orange Pi — compacto e versátil',
    icon: <Cpu size={20} />,
    color: 'from-cyan-500 to-blue-600',
  },
  {
    value: 'Mini PC',
    label: 'Mini PC',
    sub: 'Máximo desempenho, GPU dedicada, plataforma completa',
    icon: <Server size={20} />,
    color: 'from-violet-500 to-purple-700',
  },
  {
    value: 'MCU',
    label: 'Microcontrolador',
    sub: 'ESP32-S3 — consumo de mW, TinyML embarcado',
    icon: <Zap size={20} />,
    color: 'from-emerald-500 to-teal-600',
  },
  {
    value: 'Acelerador',
    label: 'Acelerador externo',
    sub: 'Hailo-8, Coral USB/M.2 — turbina um hardware existente',
    icon: <Layers size={20} />,
    color: 'from-orange-500 to-amber-600',
  },
];

const BUDGETS = [
  {
    value: 1000,
    label: 'Até R$ 1.000',
    sub: 'Aceleradores simples e MCUs',
    tag: 'Entrada',
    tagColor: 'bg-slate-100 text-slate-600',
  },
  {
    value: 2000,
    label: 'R$ 1.000 – 2.000',
    sub: 'A maioria dos SBCs e aceleradores premium',
    tag: 'Intermediário',
    tagColor: 'bg-cyan-100 text-cyan-700',
  },
  {
    value: 4000,
    label: 'R$ 2.000 – 4.000',
    sub: 'Jetson Orin, SBCs de alto desempenho',
    tag: 'Avançado',
    tagColor: 'bg-violet-100 text-violet-700',
  },
  {
    value: 99999,
    label: 'Acima de R$ 4.000',
    sub: 'Mini PC com GPU dedicada — desempenho máximo',
    tag: 'Premium',
    tagColor: 'bg-orange-100 text-orange-700',
  },
];

const POWER_OPTIONS = [
  {
    value: 5,
    label: 'Ultra baixo — menos de 5W',
    sub: 'Bateria, energia solar, dispositivo portátil/IoT',
    icon: <BatteryLow size={20} />,
  },
  {
    value: 15,
    label: 'Baixo — menos de 15W',
    sub: 'Alimentação USB-C ou adaptador pequeno',
    icon: <Bolt size={20} />,
  },
  {
    value: 30,
    label: 'Moderado — menos de 30W',
    sub: 'Fonte padrão, sem restrição severa de energia',
    icon: <Gauge size={20} />,
  },
  {
    value: 999,
    label: 'Sem restrição',
    sub: 'Tomada disponível, prioridade é desempenho',
    icon: <Server size={20} />,
  },
];

const NPU_OPTIONS = [
  {
    value: 'essential',
    label: 'Essencial — preciso de NPU/TPU',
    sub: 'Inferência em tempo real, latência crítica (<50ms)',
    color: 'border-red-300 hover:border-red-500 hover:bg-red-50',
  },
  {
    value: 'preferred',
    label: 'Preferível, mas não obrigatório',
    sub: 'NPU melhora performance, mas CPU pode suprir',
    color: 'border-orange-300 hover:border-orange-500 hover:bg-orange-50',
  },
  {
    value: 'external',
    label: 'Posso adicionar um acelerador externo',
    sub: 'Ex: Hailo-8 + RPi 5 ou Coral USB em qualquer host',
    color: 'border-blue-300 hover:border-blue-500 hover:bg-blue-50',
  },
  {
    value: 'no',
    label: 'Não preciso de NPU',
    sub: 'CPU ou GPU convencional é suficiente para meu caso',
    color: 'border-slate-300 hover:border-slate-500 hover:bg-slate-50',
  },
];

/* ─── Scoring ──────────────────────────────────────────────────── */
function scoreHardware(hw, answers) {
  let score = 0;
  const reasons = [];

  // NPU TOPS — peso varia por caso de uso
  const tops = hw.npu_tops || 0;
  if (tops > 0) {
    const topsWeight = answers.useCase === 'vision' ? 3 : answers.useCase === 'llm' ? 2 : 1.5;
    score += Math.min(tops * topsWeight, 60);
    reasons.push(`${tops} TOPS de inferência NPU`);
  }

  // RAM
  const ram = hw.ram_gb || 0;
  if (ram > 0) {
    const ramWeight = answers.useCase === 'llm' ? 4 : 2;
    score += ram * ramWeight;
    if (ram >= 8) reasons.push(`${ram}GB RAM`);
  }

  // Eficiência energética
  const watts = hw.consumo_watts_max || 99;
  if (watts <= 5) { score += 15; reasons.push('Consumo ultra baixo (~5W)'); }
  else if (watts <= 12) { score += 8; reasons.push(`Consumo eficiente (${watts}W)`); }
  else if (watts <= 20) { score += 3; }

  // Valor — quanto mais longe do limite (e mais barato), melhor custo-benefício
  const price = hw.preco_min_usd || 0;
  if (price > 0 && answers.budget < 99999) {
    const valueRatio = (answers.budget - price) / answers.budget;
    score += valueRatio * 20;
  }

  // Cobertura de domínios para multi
  if (answers.useCase === 'multi') {
    let coverage = 0;
    if (hw.visao_computacional) coverage++;
    if (hw.processamento_audio) coverage++;
    if (hw.suporte_slm) coverage++;
    score += coverage * 8;
    if (coverage >= 2) reasons.push(`Suporta ${coverage} domínios de IA`);
  }

  // Bonus por domínio principal
  const domainBonus = { vision: hw.visao_computacional, audio: hw.processamento_audio, llm: hw.suporte_slm, tinyml: hw.tinyml };
  if (domainBonus[answers.useCase]) score += 15;

  // Preferência de NPU externa
  if (answers.npu === 'preferred' && tops > 0) score += 10;

  return { ...hw, score, reasons: reasons.slice(0, 3) };
}

function getRecommendations(hardwares, answers) {
  const filtered = hardwares.filter(hw => {
    // Filtro por caso de uso
    if (answers.useCase === 'vision' && !hw.visao_computacional) return false;
    if (answers.useCase === 'audio' && !hw.processamento_audio) return false;
    if (answers.useCase === 'llm' && !hw.suporte_slm) return false;
    if (answers.useCase === 'tinyml' && !hw.tinyml) return false;
    // Filtro por categoria
    if (answers.hwType && answers.hwType !== 'any' && hw.categoria !== answers.hwType) return false;
    // Filtro por orçamento (usa preco_min como referência)
    if (answers.budget < 99999 && (hw.preco_min_usd || 0) > answers.budget) return false;
    // Filtro por consumo
    if (answers.maxPower < 999 && (hw.consumo_watts_max || 0) > answers.maxPower) return false;
    // Filtro por NPU
    if (answers.npu === 'essential' && !hw.npu_dedicada) return false;
    return true;
  });

  return filtered
    .map(hw => scoreHardware(hw, answers))
    .sort((a, b) => b.score - a.score);
}

/* ─── Helpers visuais ──────────────────────────────────────────── */
const RANK_CONFIG = [
  { icon: <Trophy size={18} />, label: 'Melhor Escolha', bg: 'bg-amber-400', text: 'text-amber-900' },
  { icon: <Medal size={18} />, label: '2ª Opção', bg: 'bg-slate-300', text: 'text-slate-800' },
  { icon: <Award size={18} />, label: '3ª Opção', bg: 'bg-orange-300', text: 'text-orange-900' },
];

const DOMAIN_LABELS = {
  visao_computacional: { label: 'Visão', color: 'bg-purple-100 text-purple-700' },
  processamento_audio: { label: 'Áudio', color: 'bg-blue-100 text-blue-700' },
  suporte_slm: { label: 'SLM/LLM', color: 'bg-indigo-100 text-indigo-700' },
  tinyml: { label: 'TinyML', color: 'bg-emerald-100 text-emerald-700' },
};

/* ─── Componente principal ─────────────────────────────────────── */
function WizardPage() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [hardwares, setHardwares] = useState([]);
  const [answers, setAnswers] = useState({
    useCase: null,
    hwType: null,
    budget: null,
    maxPower: null,
    npu: null,
  });

  useEffect(() => {
    hardwareService.getAll()
      .then(r => setHardwares(r.data))
      .catch(() => {});
  }, []);

  const pick = (key, value) => {
    const updated = { ...answers, [key]: value };
    setAnswers(updated);
    if (step < TOTAL_STEPS) setStep(step + 1);
    else setStep(TOTAL_STEPS + 1); // results
  };

  const resetWizard = () => {
    setStep(1);
    setAnswers({ useCase: null, hwType: null, budget: null, maxPower: null, npu: null });
  };

  /* ── Results page ── */
  if (step === TOTAL_STEPS + 1) {
    const results = getRecommendations(hardwares, answers);
    const useCaseLabel = USE_CASES.find(u => u.value === answers.useCase)?.label || answers.useCase;
    const budgetLabel = BUDGETS.find(b => b.value === answers.budget)?.label || '—';
    const powerLabel = POWER_OPTIONS.find(p => p.value === answers.maxPower)?.label || '—';
    const npuLabel = NPU_OPTIONS.find(n => n.value === answers.npu)?.label || '—';
    const hwTypeLabel = HW_TYPES.find(h => h.value === answers.hwType)?.label || '—';

    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-cyan-900">
        {/* Header */}
        <div className="max-w-5xl mx-auto px-6 pt-10 pb-4">
          <button
            onClick={resetWizard}
            className="flex items-center gap-2 text-slate-400 hover:text-white transition-colors mb-6"
          >
            <RotateCcw size={16} /> Refazer consulta
          </button>
          <h1 className="text-3xl font-bold text-white mb-1">
            {results.length > 0 ? '🎯 Recomendações para você' : 'Nenhum hardware encontrado'}
          </h1>
          <p className="text-slate-400 text-sm">Baseado nas suas respostas</p>
        </div>

        {/* Summary chips */}
        <div className="max-w-5xl mx-auto px-6 mb-8">
          <div className="flex flex-wrap gap-2">
            {[
              { icon: <Eye size={13} />, label: useCaseLabel },
              { icon: <DollarSign size={13} />, label: budgetLabel },
              { icon: <Cpu size={13} />, label: hwTypeLabel },
              { icon: <Bolt size={13} />, label: powerLabel.split('—')[0].trim() },
              { icon: <Gauge size={13} />, label: npuLabel.split('—')[0].trim() },
            ].map((chip, i) => (
              <span key={i} className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-slate-200 text-xs font-medium border border-white/10">
                {chip.icon} {chip.label}
              </span>
            ))}
          </div>
        </div>

        {/* Cards */}
        <div className="max-w-5xl mx-auto px-6 pb-16">
          {results.length === 0 ? (
            <div className="bg-white/10 rounded-2xl p-10 text-center border border-white/10">
              <div className="text-5xl mb-4">🔍</div>
              <h3 className="text-white font-bold text-xl mb-2">Nenhum hardware corresponde aos critérios</h3>
              <p className="text-slate-400 mb-6 text-sm">Tente relaxar os filtros de orçamento, consumo ou NPU.</p>
              <button
                onClick={resetWizard}
                className="bg-cyan-500 hover:bg-cyan-400 text-white px-6 py-2.5 rounded-xl font-semibold transition-all hover:scale-105"
              >
                Tentar novamente
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {results.slice(0, 3).map((hw, idx) => {
                const rank = RANK_CONFIG[idx];
                const domains = Object.entries(DOMAIN_LABELS).filter(([key]) => hw[key]);
                return (
                  <div
                    key={hw.id}
                    className={`bg-white rounded-2xl overflow-hidden shadow-xl border-2 ${idx === 0 ? 'border-amber-400' : 'border-transparent'} animate-fade-in`}
                    style={{ animationDelay: `${idx * 0.1}s` }}
                  >
                    <div className="flex flex-col md:flex-row">
                      {/* Image */}
                      <div className="relative md:w-48 h-40 md:h-auto flex-shrink-0">
                        <img
                          src={hw.image_url ? hardwareService.getImageUrl(hw.image_url) : 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=400&h=300&fit=crop'}
                          alt={hw.nome}
                          className="w-full h-full object-cover"
                        />
                        {/* Rank badge */}
                        <div className={`absolute top-3 left-3 flex items-center gap-1.5 px-2.5 py-1 rounded-full ${rank.bg} ${rank.text} text-xs font-bold shadow`}>
                          {rank.icon} {rank.label}
                        </div>
                      </div>

                      {/* Content */}
                      <div className="flex-1 p-5">
                        <div className="flex items-start justify-between flex-wrap gap-2">
                          <div>
                            <h3 className="text-xl font-bold text-slate-800">{hw.nome}</h3>
                            <p className="text-slate-500 text-sm">{hw.fabricante} · {hw.categoria}</p>
                          </div>
                          {(hw.preco_min_usd || hw.preco_max_usd) && (
                            <span className="text-emerald-600 font-bold text-sm bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
                              R$ {hw.preco_min_usd?.toLocaleString('pt-BR')}
                              {hw.preco_max_usd && hw.preco_max_usd !== hw.preco_min_usd
                                ? ` – ${hw.preco_max_usd?.toLocaleString('pt-BR')}`
                                : ''}
                            </span>
                          )}
                        </div>

                        {/* Spec chips */}
                        <div className="flex flex-wrap gap-2 mt-3">
                          {hw.npu_tops > 0 && (
                            <span className="text-xs px-2.5 py-1 rounded-full bg-violet-100 text-violet-700 font-semibold">
                              {hw.npu_tops} TOPS
                            </span>
                          )}
                          {hw.ram_gb && (
                            <span className="text-xs px-2.5 py-1 rounded-full bg-blue-100 text-blue-700 font-semibold">
                              {hw.ram_gb}GB RAM
                            </span>
                          )}
                          {hw.consumo_watts_max && (
                            <span className="text-xs px-2.5 py-1 rounded-full bg-amber-100 text-amber-700 font-semibold">
                              {hw.consumo_watts_idle}–{hw.consumo_watts_max}W
                            </span>
                          )}
                          {hw.gpu_arquitetura && (
                            <span className="text-xs px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-700 font-semibold">
                              {hw.gpu_arquitetura}
                            </span>
                          )}
                          {domains.map(([key, { label, color }]) => (
                            <span key={key} className={`text-xs px-2.5 py-1 rounded-full ${color} font-medium`}>
                              {label}
                            </span>
                          ))}
                        </div>

                        {/* Why reasons */}
                        {hw.reasons?.length > 0 && (
                          <div className="mt-3 flex flex-wrap gap-1.5">
                            {hw.reasons.map((r, i) => (
                              <span key={i} className="flex items-center gap-1 text-xs text-slate-500 bg-slate-50 border border-slate-200 px-2 py-0.5 rounded-full">
                                <CheckCircle2 size={11} className="text-cyan-500" /> {r}
                              </span>
                            ))}
                          </div>
                        )}

                        {/* Actions */}
                        <div className="flex gap-2 mt-4">
                          <button
                            onClick={() => navigate(`/hardware/${hw.id}`)}
                            className="flex items-center gap-1.5 px-4 py-2 bg-cyan-500 hover:bg-cyan-400 text-white rounded-lg text-sm font-semibold transition-all hover:scale-105"
                          >
                            Ver especificações <ChevronRight size={14} />
                          </button>
                          <button
                            onClick={() => navigate('/compare')}
                            className="px-4 py-2 border border-slate-200 text-slate-600 hover:bg-slate-50 rounded-lg text-sm font-medium transition-colors"
                          >
                            Comparar
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}

              {results.length > 3 && (
                <p className="text-center text-slate-400 text-sm pt-2">
                  + {results.length - 3} outros hardwares compatíveis no{' '}
                  <button onClick={() => navigate('/catalog')} className="text-cyan-400 underline hover:text-cyan-300">catálogo</button>
                </p>
              )}
            </div>
          )}

          <div className="flex gap-3 mt-8 justify-center">
            <button
              onClick={resetWizard}
              className="flex items-center gap-2 px-5 py-2.5 bg-white/10 hover:bg-white/20 text-white rounded-xl font-semibold transition-all border border-white/10"
            >
              <RotateCcw size={16} /> Refazer
            </button>
            <button
              onClick={() => navigate('/catalog')}
              className="flex items-center gap-2 px-5 py-2.5 bg-cyan-500 hover:bg-cyan-400 text-white rounded-xl font-semibold transition-all hover:scale-105"
            >
              Ver catálogo completo <ChevronRight size={16} />
            </button>
          </div>
        </div>
      </div>
    );
  }

  /* ── Question pages ── */
  const progressPct = ((step - 1) / TOTAL_STEPS) * 100;

  const STEP_LABELS = ['Caso de uso', 'Tipo de hardware', 'Orçamento', 'Consumo', 'NPU'];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-cyan-900">
      <div className="max-w-2xl mx-auto px-6 py-10">

        {/* Back */}
        <button
          onClick={() => step === 1 ? navigate('/') : setStep(step - 1)}
          className="flex items-center gap-2 text-slate-400 hover:text-white transition-colors mb-8"
        >
          <ArrowLeft size={18} /> {step === 1 ? 'Voltar ao início' : 'Passo anterior'}
        </button>

        {/* Progress */}
        <div className="mb-8">
          <div className="flex justify-between items-center mb-3">
            <span className="text-sm font-semibold text-white">
              Passo {step} <span className="text-slate-400">de {TOTAL_STEPS}</span>
            </span>
            <span className="text-xs text-slate-400">{STEP_LABELS[step - 1]}</span>
          </div>
          <div className="relative w-full bg-white/10 rounded-full h-1.5">
            <div
              className="bg-cyan-400 h-1.5 rounded-full transition-all duration-500"
              style={{ width: `${progressPct}%` }}
            />
          </div>
          {/* Step dots */}
          <div className="flex justify-between mt-2 px-0.5">
            {STEP_LABELS.map((label, i) => (
              <div key={i} className="flex flex-col items-center gap-1">
                <div
                  className={`w-2 h-2 rounded-full transition-all duration-300 ${
                    i + 1 < step ? 'bg-cyan-400' : i + 1 === step ? 'bg-cyan-300 ring-2 ring-cyan-300/40' : 'bg-white/20'
                  }`}
                />
              </div>
            ))}
          </div>
        </div>

        {/* Question card */}
        <div className="bg-white rounded-2xl shadow-2xl overflow-hidden animate-fade-in">
          <div className="p-7">

            {/* Step 1 — Caso de uso */}
            {step === 1 && (
              <>
                <h2 className="text-2xl font-bold text-slate-800 mb-1">Qual é o caso de uso principal?</h2>
                <p className="text-slate-500 text-sm mb-6">Selecione a aplicação que melhor descreve seu projeto</p>
                <div className="space-y-3">
                  {USE_CASES.map(opt => (
                    <button
                      key={opt.value}
                      onClick={() => pick('useCase', opt.value)}
                      className="w-full flex items-center gap-4 p-4 border-2 border-slate-200 rounded-xl hover:border-slate-400 hover:bg-slate-50 transition-all duration-200 group text-left"
                    >
                      <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${opt.color} flex items-center justify-center text-white flex-shrink-0 group-hover:scale-110 transition-transform`}>
                        {opt.icon}
                      </div>
                      <div>
                        <div className="font-semibold text-slate-800 text-sm">{opt.label}</div>
                        <div className="text-xs text-slate-500 mt-0.5">{opt.sub}</div>
                      </div>
                      <ChevronRight size={16} className="ml-auto text-slate-300 group-hover:text-slate-500 flex-shrink-0" />
                    </button>
                  ))}
                </div>
              </>
            )}

            {/* Step 2 — Tipo de hardware */}
            {step === 2 && (
              <>
                <h2 className="text-2xl font-bold text-slate-800 mb-1">Tipo de hardware preferido?</h2>
                <p className="text-slate-500 text-sm mb-6">Ou deixe em aberto para ver a melhor opção de qualquer categoria</p>
                <div className="space-y-3">
                  {HW_TYPES.map(opt => (
                    <button
                      key={opt.value}
                      onClick={() => pick('hwType', opt.value)}
                      className="w-full flex items-center gap-4 p-4 border-2 border-slate-200 rounded-xl hover:border-slate-400 hover:bg-slate-50 transition-all duration-200 group text-left"
                    >
                      {opt.icon && (
                        <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${opt.color} flex items-center justify-center text-white flex-shrink-0 group-hover:scale-110 transition-transform`}>
                          {opt.icon}
                        </div>
                      )}
                      {!opt.icon && (
                        <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center text-slate-500 flex-shrink-0">
                          <CheckCircle2 size={20} />
                        </div>
                      )}
                      <div>
                        <div className="font-semibold text-slate-800 text-sm">{opt.label}</div>
                        <div className="text-xs text-slate-500 mt-0.5">{opt.sub}</div>
                      </div>
                      <ChevronRight size={16} className="ml-auto text-slate-300 group-hover:text-slate-500 flex-shrink-0" />
                    </button>
                  ))}
                </div>
              </>
            )}

            {/* Step 3 — Orçamento */}
            {step === 3 && (
              <>
                <h2 className="text-2xl font-bold text-slate-800 mb-1">Qual é o seu orçamento?</h2>
                <p className="text-slate-500 text-sm mb-6">Preços em Real brasileiro (BRL), estimativas de mercado</p>
                <div className="space-y-3">
                  {BUDGETS.map(opt => (
                    <button
                      key={opt.value}
                      onClick={() => pick('budget', opt.value)}
                      className="w-full flex items-center justify-between p-4 border-2 border-slate-200 rounded-xl hover:border-slate-400 hover:bg-slate-50 transition-all duration-200 group text-left"
                    >
                      <div>
                        <div className="font-semibold text-slate-800">{opt.label}</div>
                        <div className="text-xs text-slate-500 mt-0.5">{opt.sub}</div>
                      </div>
                      <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${opt.tagColor} flex-shrink-0 ml-3`}>
                        {opt.tag}
                      </span>
                    </button>
                  ))}
                </div>
              </>
            )}

            {/* Step 4 — Consumo energético */}
            {step === 4 && (
              <>
                <h2 className="text-2xl font-bold text-slate-800 mb-1">Consumo energético é uma restrição?</h2>
                <p className="text-slate-500 text-sm mb-6">Projetos portáteis ou com bateria precisam de eficiência máxima</p>
                <div className="space-y-3">
                  {POWER_OPTIONS.map(opt => (
                    <button
                      key={opt.value}
                      onClick={() => pick('maxPower', opt.value)}
                      className="w-full flex items-center gap-4 p-4 border-2 border-slate-200 rounded-xl hover:border-slate-400 hover:bg-slate-50 transition-all duration-200 group text-left"
                    >
                      <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center text-slate-500 flex-shrink-0 group-hover:bg-cyan-50 group-hover:text-cyan-600 transition-colors">
                        {opt.icon}
                      </div>
                      <div>
                        <div className="font-semibold text-slate-800 text-sm">{opt.label}</div>
                        <div className="text-xs text-slate-500 mt-0.5">{opt.sub}</div>
                      </div>
                      <ChevronRight size={16} className="ml-auto text-slate-300 group-hover:text-slate-500 flex-shrink-0" />
                    </button>
                  ))}
                </div>
              </>
            )}

            {/* Step 5 — NPU */}
            {step === 5 && (
              <>
                <h2 className="text-2xl font-bold text-slate-800 mb-1">Você precisa de aceleração NPU/TPU?</h2>
                <p className="text-slate-500 text-sm mb-6">NPU executa inferências até 10× mais rápido que CPU pura</p>
                <div className="space-y-3">
                  {NPU_OPTIONS.map(opt => (
                    <button
                      key={opt.value}
                      onClick={() => pick('npu', opt.value)}
                      className={`w-full flex items-start gap-3 p-4 border-2 rounded-xl transition-all duration-200 text-left ${opt.color}`}
                    >
                      <div className="flex-1">
                        <div className="font-semibold text-slate-800 text-sm">{opt.label}</div>
                        <div className="text-xs text-slate-500 mt-0.5">{opt.sub}</div>
                      </div>
                      <ChevronRight size={16} className="mt-0.5 text-slate-300 flex-shrink-0" />
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>

          {/* Footer hint */}
          <div className="px-7 pb-5 flex items-center justify-between">
            <span className="text-xs text-slate-400">Clique para selecionar e avançar</span>
            {step > 1 && (
              <button
                onClick={() => setStep(step - 1)}
                className="text-xs text-slate-400 hover:text-slate-600 transition-colors flex items-center gap-1"
              >
                <ArrowLeft size={12} /> Voltar
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default WizardPage;
