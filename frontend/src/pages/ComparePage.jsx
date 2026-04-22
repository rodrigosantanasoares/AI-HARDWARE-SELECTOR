import { useState, useEffect, useMemo } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { ArrowLeft, BarChart3, Cpu, Layers, Printer } from 'lucide-react';
import { hardwareService } from '../services/hardware.service';
import { benchmarkService } from '../services/benchmark.service';

const METRIC_LABELS = {
  fps: 'FPS',
  latencia_ms: 'Latência (ms)',
  tokens_por_segundo: 'Tokens/seg',
  fator_tempo_real: 'Fator Tempo Real',
  acuracia_pct: 'Acurácia (%)',
  inferencias_por_segundo: 'Infer./seg',
};

const LOWER_IS_BETTER = ['latencia_ms'];

const TAREFA_COLORS = {
  vision: 'bg-purple-100 text-purple-700',
  audio: 'bg-blue-100 text-blue-700',
  llm: 'bg-indigo-100 text-indigo-700',
  classification: 'bg-emerald-100 text-emerald-700',
  tinyml: 'bg-teal-100 text-teal-700',
};

// Colors assigned per hardware
const HW_PALETTE = [
  { bar: 'from-cyan-400 to-cyan-600', text: 'text-cyan-700', bg: 'bg-cyan-50', border: 'border-cyan-200', dot: 'bg-cyan-500', header: 'bg-cyan-600' },
  { bar: 'from-violet-400 to-violet-600', text: 'text-violet-700', bg: 'bg-violet-50', border: 'border-violet-200', dot: 'bg-violet-500', header: 'bg-violet-600' },
  { bar: 'from-emerald-400 to-emerald-600', text: 'text-emerald-700', bg: 'bg-emerald-50', border: 'border-emerald-200', dot: 'bg-emerald-500', header: 'bg-emerald-600' },
  { bar: 'from-orange-400 to-orange-600', text: 'text-orange-700', bg: 'bg-orange-50', border: 'border-orange-200', dot: 'bg-orange-500', header: 'bg-orange-600' },
  { bar: 'from-pink-400 to-pink-600', text: 'text-pink-700', bg: 'bg-pink-50', border: 'border-pink-200', dot: 'bg-pink-500', header: 'bg-pink-600' },
];

// Colors assigned per AI model (consistent across hardware cards)
const MODEL_PALETTE = [
  'from-amber-400 to-amber-600',
  'from-sky-400 to-sky-600',
  'from-rose-400 to-rose-600',
  'from-lime-500 to-lime-700',
  'from-fuchsia-400 to-fuchsia-600',
  'from-indigo-400 to-indigo-600',
  'from-teal-400 to-teal-600',
  'from-red-400 to-red-600',
];

function ComparePage() {
  const navigate = useNavigate();
  const location = useLocation();
  const [hardwares, setHardwares] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('specs');
  const [benchView, setBenchView] = useState('models'); // 'models' | 'hardware'

  const [benchmarksByHw, setBenchmarksByHw] = useState({});
  const [loadingBenchmarks, setLoadingBenchmarks] = useState(false);

  const selectedIds = location.state?.selectedIds || [];

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await hardwareService.getAll();
        const filtered = response.data.filter(hw => selectedIds.includes(hw.id));
        setHardwares(filtered);
      } catch (error) {
        console.error('Erro ao buscar hardwares:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [selectedIds]);

  useEffect(() => {
    if (hardwares.length < 1) return;
    const fetchAllBenchmarks = async () => {
      setLoadingBenchmarks(true);
      try {
        const results = await Promise.all(
          hardwares.map(hw =>
            benchmarkService.getByHardware(hw.id)
              .then(r => ({ id: hw.id, data: r.data }))
              .catch(() => ({ id: hw.id, data: [] }))
          )
        );
        const map = {};
        results.forEach(({ id, data }) => { map[id] = data; });
        setBenchmarksByHw(map);
      } finally {
        setLoadingBenchmarks(false);
      }
    };
    fetchAllBenchmarks();
  }, [hardwares]);

  // All unique model names (for consistent color assignment)
  const allModelNames = useMemo(() => {
    const names = new Set();
    Object.values(benchmarksByHw).forEach(bmarks =>
      bmarks.forEach(b => names.add(b.modelo_ia))
    );
    return [...names].sort();
  }, [benchmarksByHw]);

  const modelColorIndex = (modelName) => allModelNames.indexOf(modelName) % MODEL_PALETTE.length;

  // VIEW 1: Per-hardware → compare different AI models
  // { hwId: { metrica: { lowerIsBetter, entries: [{modelo_ia, tarefa, valor, precisao}] } } }
  const byHardwareData = useMemo(() => {
    const result = {};
    hardwares.forEach(hw => {
      const bmarks = benchmarksByHw[hw.id] || [];
      const byMetric = {};
      bmarks.forEach(b => {
        if (!byMetric[b.metrica]) {
          byMetric[b.metrica] = { lowerIsBetter: LOWER_IS_BETTER.includes(b.metrica), entries: [] };
        }
        byMetric[b.metrica].entries.push({
          modelo_ia: b.modelo_ia,
          tarefa: b.tarefa,
          valor: parseFloat(b.valor),
          precisao: b.precisao,
        });
      });
      // Only keep metrics with 2+ models
      const filtered = Object.fromEntries(
        Object.entries(byMetric).filter(([, m]) => m.entries.length >= 2)
      );
      if (Object.keys(filtered).length > 0) result[hw.id] = filtered;
    });
    return result;
  }, [hardwares, benchmarksByHw]);

  // VIEW 2: Per-model → compare different hardware
  // { modelo_ia: { tarefa, metrics: { metrica: { lowerIsBetter, entries: [{hw, valor, precisao}] } } } }
  const byModelData = useMemo(() => {
    const result = {};
    hardwares.forEach(hw => {
      const bmarks = benchmarksByHw[hw.id] || [];
      bmarks.forEach(b => {
        if (!result[b.modelo_ia]) result[b.modelo_ia] = { tarefa: b.tarefa, metrics: {} };
        if (!result[b.modelo_ia].metrics[b.metrica]) {
          result[b.modelo_ia].metrics[b.metrica] = {
            lowerIsBetter: LOWER_IS_BETTER.includes(b.metrica),
            entries: [],
          };
        }
        result[b.modelo_ia].metrics[b.metrica].entries.push({
          hw,
          valor: parseFloat(b.valor),
          precisao: b.precisao,
        });
      });
    });
    // Only keep models where at least one metric has 2+ hardware
    return Object.fromEntries(
      Object.entries(result).filter(([, { metrics }]) =>
        Object.values(metrics).some(m => m.entries.length >= 2)
      )
    );
  }, [hardwares, benchmarksByHw]);

  const hasModelView = Object.keys(byHardwareData).length > 0;
  const hasHardwareView = Object.keys(byModelData).length > 0;
  const hasAnyBenchmarks = Object.values(benchmarksByHw).some(arr => arr.length > 0);
  const totalBenchmarks = Object.values(benchmarksByHw).reduce((s, arr) => s + arr.length, 0);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <p className="text-gray-500">Carregando comparação...</p>
      </div>
    );
  }

  if (hardwares.length < 2) {
    return (
      <div className="min-h-screen bg-gray-50">
        <nav className="bg-white shadow-sm border-b">
          <div className="max-w-7xl mx-auto px-6 py-4">
            <button onClick={() => navigate('/catalog')} className="flex items-center gap-2 text-gray-600 hover:text-gray-800">
              <ArrowLeft size={20} />
              Voltar ao Catálogo
            </button>
          </div>
        </nav>
        <div className="text-center py-16">
          <BarChart3 size={64} className="mx-auto text-gray-300 mb-4" />
          <p className="text-gray-500 text-lg">Selecione pelo menos 2 dispositivos para comparar</p>
          <button onClick={() => navigate('/catalog')} className="mt-4 bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700">
            Voltar ao Catálogo
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white shadow-sm border-b no-print">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <button onClick={() => navigate('/catalog')} className="flex items-center gap-2 text-gray-600 hover:text-gray-800">
            <ArrowLeft size={20} />
            Voltar ao Catálogo
          </button>
          <button
            onClick={() => window.print()}
            className="flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-slate-800 border border-slate-300 hover:border-slate-400 px-3 py-1.5 rounded-lg transition-all"
          >
            <Printer size={15} /> Exportar PDF
          </button>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-6 py-8 print-page">
        <h1 className="text-3xl font-bold text-gray-800 mb-6">Comparação Detalhada</h1>

        {/* Main tabs */}
        <div className="flex gap-1 border-b border-gray-200 mb-8 no-print">
          <TabButton active={activeTab === 'specs'} onClick={() => setActiveTab('specs')} label="Especificações" />
          <TabButton
            active={activeTab === 'benchmarks'}
            onClick={() => setActiveTab('benchmarks')}
            label={totalBenchmarks > 0 ? `Benchmarks (${totalBenchmarks})` : 'Benchmarks'}
          />
        </div>

        {/* ── Specs Tab ── */}
        {activeTab === 'specs' && (
          <>
            <div className="bg-white rounded-lg shadow-sm overflow-hidden mb-8">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Especificação</th>
                    {hardwares.map((hw, idx) => (
                      <th key={hw.id} className="px-6 py-3 text-center text-sm font-semibold text-gray-700">
                        <div className="flex items-center justify-center gap-2">
                          <div className={`w-2.5 h-2.5 rounded-full ${HW_PALETTE[idx % HW_PALETTE.length].dot}`} />
                          {hw.nome}
                        </div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  <ComparisonRow label="Fabricante" values={hardwares.map(hw => hw.fabricante || 'N/A')} />
                  <ComparisonRow label="Categoria" values={hardwares.map(hw => hw.categoria || 'N/A')} />
                  <ComparisonRow label="Preço (USD)" values={hardwares.map(hw => hw.preco_min_usd ? `$${hw.preco_min_usd}` : 'N/A')} highlight="lower" />
                  <ComparisonRow label="RAM" values={hardwares.map(hw => hw.ram_gb ? `${hw.ram_gb}GB` : 'N/A')} highlight="higher" />
                  <ComparisonRow label="NPU (TOPS)" values={hardwares.map(hw => hw.npu_tops ? `${hw.npu_tops}` : 'N/A')} highlight="higher" />
                  <ComparisonRow label="Consumo" values={hardwares.map(hw => hw.consumo_watts_max ? `${hw.consumo_watts_max}W` : 'N/A')} highlight="lower" />
                  <ComparisonRow label="Storage" values={hardwares.map(hw => hw.storage_gb ? `${hw.storage_gb}GB` : 'N/A')} highlight="higher" />
                  <ComparisonRow label="Visão Computacional" values={hardwares.map(hw => hw.visao_computacional ? '✓ Sim' : '✗ Não')} />
                  <ComparisonRow label="Áudio" values={hardwares.map(hw => hw.processamento_audio ? '✓ Sim' : '✗ Não')} />
                  <ComparisonRow label="LLMs/SLMs" values={hardwares.map(hw => hw.suporte_slm ? '✓ Sim' : '✗ Não')} />
                </tbody>
              </table>
            </div>
            <button onClick={() => navigate('/catalog')} className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 no-print">
              Voltar ao Catálogo
            </button>
          </>
        )}

        {/* ── Benchmarks Tab ── */}
        {activeTab === 'benchmarks' && (
          <div>
            {loadingBenchmarks ? (
              <div className="flex items-center justify-center py-20">
                <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-500" />
              </div>
            ) : !hasAnyBenchmarks ? (
              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-12 text-center">
                <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-5">
                  <BarChart3 size={36} className="text-slate-300" />
                </div>
                <h3 className="text-xl font-bold text-slate-700 mb-2">Sem benchmarks disponíveis</h3>
                <p className="text-slate-400 max-w-md mx-auto text-sm leading-relaxed">
                  Nenhum dos dispositivos selecionados possui benchmarks cadastrados. Adicione pelo painel de admin.
                </p>
              </div>
            ) : (
              <>
                {/* Sub-view toggle */}
                <div className="flex items-center gap-2 bg-slate-100 p-1 rounded-xl w-fit mb-8">
                  <button
                    onClick={() => setBenchView('models')}
                    className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                      benchView === 'models'
                        ? 'bg-white text-slate-800 shadow-sm'
                        : 'text-slate-500 hover:text-slate-700'
                    }`}
                  >
                    <Layers size={15} />
                    Modelos por dispositivo
                  </button>
                  <button
                    onClick={() => setBenchView('hardware')}
                    className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                      benchView === 'hardware'
                        ? 'bg-white text-slate-800 shadow-sm'
                        : 'text-slate-500 hover:text-slate-700'
                    }`}
                  >
                    <Cpu size={15} />
                    Dispositivos por modelo
                  </button>
                </div>

                {/* VIEW 1: Models per hardware */}
                {benchView === 'models' && (
                  <div className="space-y-6">
                    {!hasModelView ? (
                      <EmptySection text="Nenhum dispositivo tem 2 ou mais modelos testados na mesma métrica para comparar." />
                    ) : (
                      hardwares.map((hw, hwIdx) => {
                        const metrics = byHardwareData[hw.id];
                        if (!metrics) return null;
                        const pal = HW_PALETTE[hwIdx % HW_PALETTE.length];
                        return (
                          <div key={hw.id} className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                            <div className={`px-6 py-4 ${pal.bg} border-b ${pal.border} flex items-center gap-3`}>
                              <div className={`w-3 h-3 rounded-full ${pal.dot}`} />
                              <span className={`font-bold text-base ${pal.text}`}>{hw.nome}</span>
                            </div>
                            <div className="p-6 space-y-8">
                              {Object.entries(metrics).map(([metrica, { lowerIsBetter, entries }]) => {
                                const maxVal = Math.max(...entries.map(e => e.valor));
                                const bestVal = lowerIsBetter
                                  ? Math.min(...entries.map(e => e.valor))
                                  : Math.max(...entries.map(e => e.valor));
                                const sorted = [...entries].sort((a, b) =>
                                  lowerIsBetter ? a.valor - b.valor : b.valor - a.valor
                                );
                                return (
                                  <MetricChart
                                    key={metrica}
                                    metrica={metrica}
                                    lowerIsBetter={lowerIsBetter}
                                    rows={sorted.map(e => ({
                                      label: e.modelo_ia,
                                      sublabel: e.tarefa,
                                      valor: e.valor,
                                      precisao: e.precisao,
                                      isBest: e.valor === bestVal,
                                      barColor: MODEL_PALETTE[modelColorIndex(e.modelo_ia)],
                                    }))}
                                    maxVal={maxVal}
                                    labelWidth="w-44"
                                    showTarefa
                                  />
                                );
                              })}
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                )}

                {/* VIEW 2: Hardware per model */}
                {benchView === 'hardware' && (
                  <div className="space-y-6">
                    {/* Hardware legend */}
                    <div className="flex flex-wrap gap-3">
                      {hardwares.map((hw, idx) => {
                        const pal = HW_PALETTE[idx % HW_PALETTE.length];
                        return (
                          <div key={hw.id} className={`flex items-center gap-2 px-3 py-2 rounded-lg border ${pal.bg} ${pal.border}`}>
                            <div className={`w-3 h-3 rounded-full flex-shrink-0 ${pal.dot}`} />
                            <span className={`text-sm font-semibold ${pal.text}`}>{hw.nome}</span>
                          </div>
                        );
                      })}
                    </div>

                    {!hasHardwareView ? (
                      <EmptySection text="Nenhum modelo de IA foi testado em 2 ou mais dos dispositivos selecionados." />
                    ) : (
                      Object.entries(byModelData).map(([modelName, { tarefa, metrics }]) => (
                        <div key={modelName} className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                          <div className="px-6 py-4 bg-slate-50 border-b border-slate-100 flex items-center gap-3">
                            <span className="font-bold text-slate-800 text-base">{modelName}</span>
                            {tarefa && (
                              <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${TAREFA_COLORS[tarefa] || 'bg-slate-100 text-slate-600'}`}>
                                {tarefa}
                              </span>
                            )}
                          </div>
                          <div className="p-6 space-y-8">
                            {Object.entries(metrics)
                              .filter(([, m]) => m.entries.length >= 2)
                              .map(([metrica, { lowerIsBetter, entries }]) => {
                                const maxVal = Math.max(...entries.map(e => e.valor));
                                const bestVal = lowerIsBetter
                                  ? Math.min(...entries.map(e => e.valor))
                                  : Math.max(...entries.map(e => e.valor));
                                const sorted = [...entries].sort((a, b) =>
                                  lowerIsBetter ? a.valor - b.valor : b.valor - a.valor
                                );
                                return (
                                  <MetricChart
                                    key={metrica}
                                    metrica={metrica}
                                    lowerIsBetter={lowerIsBetter}
                                    rows={sorted.map(e => {
                                      const hwIdx = hardwares.findIndex(h => h.id === e.hw.id);
                                      return {
                                        label: e.hw.nome,
                                        valor: e.valor,
                                        precisao: e.precisao,
                                        isBest: e.valor === bestVal,
                                        barColor: HW_PALETTE[hwIdx % HW_PALETTE.length].bar,
                                      };
                                    })}
                                    maxVal={maxVal}
                                    labelWidth="w-40"
                                  />
                                );
                              })}
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                )}
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

// ── MetricChart ────────────────────────────────────────────────────────────────
const MetricChart = ({ metrica, lowerIsBetter, rows, maxVal, labelWidth = 'w-40', showTarefa = false }) => (
  <div>
    <div className="flex items-center justify-between mb-3">
      <span className="text-sm font-semibold text-slate-700">
        {METRIC_LABELS[metrica] || metrica}
      </span>
      <span className="text-xs text-slate-400">
        {lowerIsBetter ? '↓ menor = melhor' : '↑ maior = melhor'}
      </span>
    </div>
    <div className="space-y-2.5">
      {rows.map((row, i) => (
        <div key={i} className="flex items-center gap-3">
          <div className={`${labelWidth} text-sm text-right truncate flex-shrink-0 text-slate-600 font-medium`}>
            <div className="truncate">{row.label}</div>
            {showTarefa && row.sublabel && (
              <div className={`text-xs px-1.5 py-0.5 rounded-full inline-block mt-0.5 ${TAREFA_COLORS[row.sublabel] || 'bg-slate-100 text-slate-500'}`}>
                {row.sublabel}
              </div>
            )}
          </div>
          <div className="flex-1 bg-slate-100 rounded-full h-9 relative overflow-hidden">
            <div
              className={`h-full rounded-full flex items-center justify-end pr-3 bg-gradient-to-r ${row.barColor} transition-all duration-700`}
              style={{ width: `${Math.max(maxVal > 0 ? (row.valor / maxVal) * 100 : 0, 6)}%` }}
            >
              <span className="text-xs font-bold text-white drop-shadow-sm">{row.valor}</span>
            </div>
          </div>
          {row.precisao && (
            <span className="text-xs text-slate-400 flex-shrink-0 w-10">{row.precisao}</span>
          )}
          {row.isBest ? (
            <span className="text-xs px-2 py-0.5 rounded-full font-bold flex-shrink-0 bg-slate-800 text-white w-14 text-center">
              melhor
            </span>
          ) : (
            <span className="w-14 flex-shrink-0" />
          )}
        </div>
      ))}
    </div>
  </div>
);

// ── EmptySection ───────────────────────────────────────────────────────────────
const EmptySection = ({ text }) => (
  <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center">
    <p className="text-slate-400 text-sm max-w-sm mx-auto">{text}</p>
  </div>
);

// ── ComparisonRow ──────────────────────────────────────────────────────────────
const ComparisonRow = ({ label, values, highlight }) => {
  const numericValues = values.map(v => {
    const num = parseFloat(String(v).replace(/[^0-9.]/g, ''));
    return isNaN(num) ? null : num;
  });

  const getBestIndex = () => {
    if (!highlight) return -1;
    const nums = numericValues.filter(v => v !== null);
    if (nums.length === 0) return -1;
    const best = highlight === 'higher' ? Math.max(...nums) : Math.min(...nums);
    return numericValues.findIndex(v => v === best);
  };

  const bestIndex = getBestIndex();

  return (
    <tr>
      <td className="px-6 py-4 text-sm font-medium text-gray-700">{label}</td>
      {values.map((value, idx) => (
        <td
          key={idx}
          className={`px-6 py-4 text-sm text-center ${
            bestIndex === idx ? 'bg-green-50 text-green-800 font-semibold' : 'text-gray-600'
          }`}
        >
          {value}
        </td>
      ))}
    </tr>
  );
};

// ── TabButton ──────────────────────────────────────────────────────────────────
const TabButton = ({ active, onClick, label }) => (
  <button
    onClick={onClick}
    className={`px-6 py-3 font-medium border-b-2 transition-all text-sm ${
      active
        ? 'border-blue-500 text-blue-600 bg-blue-50'
        : 'border-transparent text-slate-600 hover:text-slate-800 hover:bg-slate-50'
    }`}
  >
    {label}
  </button>
);

export default ComparePage;
