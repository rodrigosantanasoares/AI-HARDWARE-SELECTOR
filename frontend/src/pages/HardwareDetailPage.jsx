import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Cpu, Zap, Database, Wifi, Eye, Mic, Brain, TrendingUp, DollarSign, Settings, AlertCircle, BarChart2, ChevronDown } from 'lucide-react';
import { hardwareService } from '../services/hardware.service';
import { benchmarkService } from '../services/benchmark.service';

const METRIC_LABELS = {
  fps: 'FPS',
  latencia_ms: 'Latência (ms)',
  tokens_por_segundo: 'Tokens/seg',
  fator_tempo_real: 'Fator Tempo Real',
  acuracia_pct: 'Acurácia (%)',
  inferencias_por_segundo: 'Inferências/seg',
};

const TAREFA_COLORS = {
  vision: 'bg-purple-100 text-purple-700',
  audio: 'bg-blue-100 text-blue-700',
  llm: 'bg-indigo-100 text-indigo-700',
  classification: 'bg-emerald-100 text-emerald-700',
  tinyml: 'bg-teal-100 text-teal-700',
};

// Lower is better for these metrics
const LOWER_IS_BETTER = ['latencia_ms'];

const MODEL_PALETTE = [
  'from-cyan-400 to-cyan-600',
  'from-violet-400 to-violet-600',
  'from-emerald-400 to-emerald-600',
  'from-orange-400 to-orange-600',
  'from-pink-400 to-pink-600',
  'from-amber-400 to-amber-600',
  'from-sky-400 to-sky-600',
  'from-rose-400 to-rose-600',
];

function HardwareDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [hardware, setHardware] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('specs');

  // Benchmarks state
  const [benchmarks, setBenchmarks] = useState([]);
  const [compareData, setCompareData] = useState([]);
  const [compareFilter, setCompareFilter] = useState(null); // { modelo_ia, metrica }
  const [loadingBenchmarks, setLoadingBenchmarks] = useState(false);

  useEffect(() => {
    fetchHardware();
    fetchBenchmarks();
  }, [id]);

  const fetchHardware = async () => {
    try {
      const response = await hardwareService.getById(id);
      setHardware(response.data);
    } catch (error) {
      console.error('Erro ao buscar hardware:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchBenchmarks = async () => {
    setLoadingBenchmarks(true);
    try {
      const r = await benchmarkService.getByHardware(id);
      setBenchmarks(r.data);
      // Auto-select first model+metric for comparison
      if (r.data.length > 0) {
        const first = r.data[0];
        setCompareFilter({ modelo_ia: first.modelo_ia, metrica: first.metrica });
        fetchCompare(first.modelo_ia, first.metrica);
      }
    } catch {
      setBenchmarks([]);
    } finally {
      setLoadingBenchmarks(false);
    }
  };

  const fetchCompare = async (modeloIa, metrica) => {
    try {
      const r = await benchmarkService.getCompare(modeloIa, metrica);
      setCompareData(r.data);
    } catch {
      setCompareData([]);
    }
  };

  const handleCompareFilterChange = (modeloIa, metrica) => {
    setCompareFilter({ modelo_ia: modeloIa, metrica });
    fetchCompare(modeloIa, metrica);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-cyan-500 mx-auto mb-4"></div>
          <p className="text-slate-600">Carregando...</p>
        </div>
      </div>
    );
  }

  if (!hardware) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-center bg-white rounded-xl shadow-lg p-8">
          <p className="text-slate-600 mb-4 text-lg">Hardware não encontrado</p>
          <button
            onClick={() => navigate('/catalog')}
            className="bg-cyan-500 text-white px-6 py-2 rounded-lg hover:bg-cyan-600 transition"
          >
            Voltar ao Catálogo
          </button>
        </div>
      </div>
    );
  }

  const imageUrl = hardware.image_url
    ? hardwareService.getImageUrl(hardware.image_url)
    : 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=800&h=600&fit=crop';

  // Group benchmarks by modelo_ia for the table
  const groupedBenchmarks = benchmarks.reduce((acc, b) => {
    if (!acc[b.modelo_ia]) acc[b.modelo_ia] = [];
    acc[b.modelo_ia].push(b);
    return acc;
  }, {});

  // Unique model+metric combos for the dropdown
  const modelMetricOptions = [];
  const seen = new Set();
  benchmarks.forEach(b => {
    const key = `${b.modelo_ia}|${b.metrica}`;
    if (!seen.has(key)) {
      seen.add(key);
      modelMetricOptions.push({ modelo_ia: b.modelo_ia, metrica: b.metrica, tarefa: b.tarefa });
    }
  });

  // Bar chart data
  const isLowerBetter = compareFilter && LOWER_IS_BETTER.includes(compareFilter.metrica);
  const sortedCompare = isLowerBetter
    ? [...compareData].sort((a, b) => a.valor - b.valor)
    : compareData;
  const maxVal = sortedCompare.length > 0 ? Math.max(...sortedCompare.map(d => parseFloat(d.valor))) : 1;
  const bestVal = isLowerBetter
    ? Math.min(...sortedCompare.map(d => parseFloat(d.valor)))
    : Math.max(...sortedCompare.map(d => parseFloat(d.valor)));

  // Unique models count
  const uniqueModels = [...new Set(benchmarks.map(b => b.modelo_ia))].length;

  // Within-hardware model comparison: group by metric, entries = different models
  const allModelNames = [...new Set(benchmarks.map(b => b.modelo_ia))].sort();
  const byMetric = benchmarks.reduce((acc, b) => {
    if (!acc[b.metrica]) {
      acc[b.metrica] = { lowerIsBetter: LOWER_IS_BETTER.includes(b.metrica), entries: [] };
    }
    // One entry per model (avoid duplicates — keep highest/lowest if repeated)
    const existing = acc[b.metrica].entries.find(e => e.modelo_ia === b.modelo_ia);
    const val = parseFloat(b.valor);
    if (!existing) {
      acc[b.metrica].entries.push({ modelo_ia: b.modelo_ia, tarefa: b.tarefa, valor: val, precisao: b.precisao });
    } else if (LOWER_IS_BETTER.includes(b.metrica) ? val < existing.valor : val > existing.valor) {
      existing.valor = val;
    }
    return acc;
  }, {});
  const metricsWithModels = Object.entries(byMetric).filter(([, m]) => m.entries.length >= 2);
  const bestFps = benchmarks.filter(b => b.metrica === 'fps').sort((a, b) => b.valor - a.valor)[0];
  const bestLatency = benchmarks.filter(b => b.metrica === 'latencia_ms').sort((a, b) => a.valor - b.valor)[0];

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="bg-gradient-to-br from-slate-900 via-slate-800 to-cyan-900 text-white">
        <div className="max-w-7xl mx-auto px-6 py-12">
          <button
            onClick={() => navigate('/catalog')}
            className="flex items-center gap-2 text-slate-300 hover:text-white mb-6 transition"
          >
            <ArrowLeft size={20} />
            Voltar ao Catálogo
          </button>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
            <div className="animate-fade-in">
              <img
                src={imageUrl}
                alt={hardware.nome}
                className="w-full h-80 object-cover rounded-2xl shadow-2xl"
              />
            </div>

            <div className="animate-fade-in delay-100">
              <div className="flex flex-wrap gap-2 mb-4">
                <span className="bg-slate-700 px-3 py-1 rounded-full text-sm font-medium">
                  {hardware.categoria}
                </span>
                {hardware.dominio_principal && (
                  <span className="bg-indigo-500 text-white px-3 py-1 rounded-full text-sm font-bold">
                    {hardware.dominio_principal}
                  </span>
                )}
                {hardware.npu_dedicada && (
                  <span className="bg-cyan-500 text-white px-3 py-1 rounded-full text-sm font-bold shadow-lg shadow-cyan-500/50">
                    NPU Dedicada
                  </span>
                )}
              </div>

              <h1 className="text-4xl font-bold mb-2">{hardware.nome}</h1>
              <p className="text-xl text-slate-300 mb-6">{hardware.fabricante}</p>

              <div className="flex flex-wrap gap-4 mb-6">
                {hardware.visao_computacional && (
                  <div className="flex items-center gap-2 bg-slate-700/50 px-4 py-2 rounded-lg">
                    <Eye size={20} className="text-purple-400" />
                    <span className="text-sm">Visão Computacional</span>
                  </div>
                )}
                {hardware.processamento_audio && (
                  <div className="flex items-center gap-2 bg-slate-700/50 px-4 py-2 rounded-lg">
                    <Mic size={20} className="text-blue-400" />
                    <span className="text-sm">Processamento de Áudio</span>
                  </div>
                )}
                {hardware.suporte_slm && (
                  <div className="flex items-center gap-2 bg-slate-700/50 px-4 py-2 rounded-lg">
                    <Brain size={20} className="text-indigo-400" />
                    <span className="text-sm">LLMs/SLMs</span>
                  </div>
                )}
                {hardware.tinyml && (
                  <div className="flex items-center gap-2 bg-slate-700/50 px-4 py-2 rounded-lg">
                    <Cpu size={20} className="text-green-400" />
                    <span className="text-sm">TinyML</span>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-3 gap-4">
                {hardware.npu_tops && (
                  <div className="bg-slate-700/30 backdrop-blur rounded-lg p-3 border border-slate-600">
                    <div className="text-2xl font-bold text-cyan-400">{hardware.npu_tops}</div>
                    <div className="text-xs text-slate-400">TOPS NPU</div>
                  </div>
                )}
                {hardware.ram_gb && (
                  <div className="bg-slate-700/30 backdrop-blur rounded-lg p-3 border border-slate-600">
                    <div className="text-2xl font-bold text-cyan-400">{hardware.ram_gb}GB</div>
                    <div className="text-xs text-slate-400">RAM</div>
                  </div>
                )}
                {hardware.consumo_watts_max && (
                  <div className="bg-slate-700/30 backdrop-blur rounded-lg p-3 border border-slate-600">
                    <div className="text-2xl font-bold text-cyan-400">{hardware.consumo_watts_max}W</div>
                    <div className="text-xs text-slate-400">Consumo</div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white border-b border-slate-200 sticky top-16 z-10 shadow-sm">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex gap-1">
            <TabButton active={activeTab === 'specs'} onClick={() => setActiveTab('specs')} label="Especificações Técnicas" />
            <TabButton
              active={activeTab === 'benchmarks'}
              onClick={() => setActiveTab('benchmarks')}
              label={benchmarks.length > 0 ? `Benchmarks (${benchmarks.length})` : 'Benchmarks'}
            />
            <TabButton active={activeTab === 'examples'} onClick={() => setActiveTab('examples')} label="Exemplos" />
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-12">
        {/* ── Specs Tab ── */}
        {activeTab === 'specs' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-fade-in">
            <SpecCard
              icon={<Brain className="text-indigo-500" size={24} />}
              title="Domínio e Aplicação"
              specs={[
                hardware.dominio_principal && { label: 'Domínio Principal', value: hardware.dominio_principal },
                hardware.melhor_aplicacao && { label: 'Melhor Aplicação', value: hardware.melhor_aplicacao },
                hardware.categoria && { label: 'Categoria', value: hardware.categoria }
              ].filter(Boolean)}
            />

            {hardware.frameworks_ia && hardware.frameworks_ia.length > 0 && (
              <div className="md:col-span-2">
                <SpecCard
                  icon={<Settings className="text-cyan-500" size={24} />}
                  title="Frameworks de IA Suportados"
                  specs={[{ label: 'Frameworks', value: hardware.frameworks_ia.join(', ') }]}
                />
              </div>
            )}

            {(hardware.preco_min_usd || hardware.preco_max_usd) && (
              <SpecCard
                icon={<DollarSign className="text-green-500" size={24} />}
                title="Preço Médio (BRL)"
                specs={[{
                  label: 'Faixa de Preço',
                  value: (hardware.preco_min_usd && hardware.preco_max_usd)
                    ? ('R$ ' + hardware.preco_min_usd + ' - R$ ' + hardware.preco_max_usd)
                    : hardware.preco_min_usd
                    ? ('A partir de R$ ' + hardware.preco_min_usd)
                    : ('Até R$ ' + hardware.preco_max_usd)
                }]}
              />
            )}

            <SpecCard
              icon={<Cpu className="text-cyan-500" size={24} />}
              title="Processamento"
              specs={[
                hardware.cpu_arquitetura && { label: 'CPU', value: hardware.cpu_arquitetura },
                hardware.cpu_cores && { label: 'Cores', value: String(hardware.cpu_cores) },
                hardware.cpu_freq_ghz && { label: 'Frequência', value: hardware.cpu_freq_ghz + ' GHz' },
                hardware.cpu_frequencia_mhz && { label: 'Frequência', value: hardware.cpu_frequencia_mhz + ' MHz' },
                hardware.gpu_arquitetura && { label: 'GPU', value: hardware.gpu_arquitetura },
                hardware.gpu_cores && { label: 'GPU Cores', value: String(hardware.gpu_cores) },
                hardware.gpu_memoria_gb && { label: 'VRAM', value: hardware.gpu_memoria_gb + 'GB' }
              ].filter(Boolean)}
            />

            {(hardware.npu_dedicada || hardware.acelerador_tipo) && (
              <SpecCard
                icon={<Zap className="text-yellow-500" size={24} />}
                title="Acelerador IA"
                specs={[
                  hardware.acelerador_tipo && { label: 'Tipo', value: hardware.acelerador_tipo },
                  hardware.npu_tops && { label: 'Performance', value: hardware.npu_tops + ' TOPS' },
                  hardware.interface_conexao && { label: 'Interface', value: hardware.interface_conexao },
                  hardware.precisao && { label: 'Precisão', value: hardware.precisao }
                ].filter(Boolean)}
              />
            )}

            <SpecCard
              icon={<Database className="text-purple-500" size={24} />}
              title="Memória"
              specs={[
                hardware.ram_gb && {
                  label: 'RAM',
                  value: (hardware.ram_gb + 'GB ' + (hardware.ram_tipo || '')).trim() +
                         (hardware.ram_expansao_max_gb ? (' (expansível até ' + hardware.ram_expansao_max_gb + 'GB)') : '')
                },
                hardware.memoria_sram_kb && { label: 'SRAM', value: hardware.memoria_sram_kb + ' KB' },
                hardware.memoria_psram_mb && { label: 'PSRAM', value: hardware.memoria_psram_mb + ' MB' },
                hardware.storage_gb && {
                  label: 'Storage',
                  value: (hardware.storage_gb + 'GB ' + (hardware.storage_tipo || '')).trim() +
                         (hardware.storage_expansao_max_gb ? (' (expansível até ' + hardware.storage_expansao_max_gb + 'GB)') : '')
                }
              ].filter(Boolean)}
            />

            <SpecCard
              icon={<Zap className="text-orange-500" size={24} />}
              title="Consumo Energético"
              specs={[
                hardware.consumo_watts_idle && { label: 'Idle', value: hardware.consumo_watts_idle + ' W' },
                hardware.consumo_watts_max && { label: 'Máximo', value: hardware.consumo_watts_max + ' W' },
                hardware.voltagem && { label: 'Tensão de Operação', value: hardware.voltagem },
                hardware.temperatura_operacao && { label: 'Temp. de Operação', value: hardware.temperatura_operacao }
              ].filter(Boolean)}
            />

            <SpecCard
              icon={<Wifi className="text-blue-500" size={24} />}
              title="Conectividade"
              specs={[
                (hardware.conectividade && hardware.conectividade.length > 0) && {
                  label: 'Interfaces',
                  value: hardware.conectividade.join(', ')
                },
                hardware.pinos_gpio && { label: 'Pinos GPIO', value: String(hardware.pinos_gpio) }
              ].filter(Boolean)}
            />

            {hardware.compatibilidade && (
              <div className="md:col-span-2">
                <SpecCard
                  icon={<TrendingUp className="text-green-500" size={24} />}
                  title="Compatibilidade"
                  specs={[{ label: 'Dispositivos Compatíveis', value: hardware.compatibilidade }]}
                />
              </div>
            )}

            {hardware.observacoes && (
              <div className="md:col-span-2">
                <SpecCard
                  icon={<AlertCircle className="text-amber-500" size={24} />}
                  title="Observações"
                  specs={[{ label: 'Notas', value: hardware.observacoes }]}
                />
              </div>
            )}
          </div>
        )}

        {/* ── Benchmarks Tab ── */}
        {activeTab === 'benchmarks' && (
          <div className="animate-fade-in">
            {loadingBenchmarks ? (
              <div className="flex items-center justify-center py-16">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-cyan-500"></div>
              </div>
            ) : benchmarks.length === 0 ? (
              /* Empty state */
              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-12 text-center">
                <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-5">
                  <BarChart2 size={36} className="text-slate-300" />
                </div>
                <h3 className="text-xl font-bold text-slate-700 mb-2">Benchmarks em preparação</h3>
                <p className="text-slate-400 max-w-md mx-auto mb-6 text-sm leading-relaxed">
                  Os resultados de benchmark para o <strong>{hardware.nome}</strong> serão publicados conforme os testes forem realizados pela equipe CEIA.
                </p>
                <div className="bg-slate-50 rounded-xl p-5 text-left max-w-lg mx-auto border border-slate-100">
                  <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-3">Modelos previstos para teste</p>
                  <div className="flex flex-wrap gap-2">
                    {['YOLOv8n', 'YOLOv8s', 'Whisper Tiny', 'Phi-3 Mini', 'MobileNetV2', 'ResNet-50'].map(m => (
                      <span key={m} className="bg-white border border-slate-200 text-slate-600 text-xs px-3 py-1 rounded-full">{m}</span>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-6">
                {/* ── Quick stats ── */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <StatCard
                    label="Benchmarks realizados"
                    value={benchmarks.length}
                    color="text-cyan-600"
                    bg="bg-cyan-50"
                    border="border-cyan-100"
                  />
                  <StatCard
                    label="Modelos testados"
                    value={uniqueModels}
                    color="text-violet-600"
                    bg="bg-violet-50"
                    border="border-violet-100"
                  />
                  {bestFps && (
                    <StatCard
                      label="Melhor FPS"
                      value={`${bestFps.valor} fps`}
                      sub={bestFps.modelo_ia}
                      color="text-emerald-600"
                      bg="bg-emerald-50"
                      border="border-emerald-100"
                    />
                  )}
                  {bestLatency && (
                    <StatCard
                      label="Menor Latência"
                      value={`${bestLatency.valor} ms`}
                      sub={bestLatency.modelo_ia}
                      color="text-orange-600"
                      bg="bg-orange-50"
                      border="border-orange-100"
                    />
                  )}
                </div>

                {/* ── Models comparison chart ── */}
                {metricsWithModels.length > 0 && (
                  <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
                    <div className="mb-6">
                      <h3 className="text-lg font-bold text-slate-800">Comparação entre modelos</h3>
                      <p className="text-sm text-slate-400 mt-0.5">Desempenho dos modelos testados neste hardware</p>
                    </div>
                    <div className="space-y-8">
                      {metricsWithModels.map(([metrica, { lowerIsBetter, entries }]) => {
                        const maxV = Math.max(...entries.map(e => e.valor));
                        const bestV = lowerIsBetter
                          ? Math.min(...entries.map(e => e.valor))
                          : Math.max(...entries.map(e => e.valor));
                        const sorted = [...entries].sort((a, b) =>
                          lowerIsBetter ? a.valor - b.valor : b.valor - a.valor
                        );
                        return (
                          <div key={metrica}>
                            <div className="flex items-center justify-between mb-3">
                              <span className="text-sm font-semibold text-slate-700">
                                {METRIC_LABELS[metrica] || metrica}
                              </span>
                              <span className="text-xs text-slate-400">
                                {lowerIsBetter ? '↓ menor = melhor' : '↑ maior = melhor'}
                              </span>
                            </div>
                            <div className="space-y-2.5">
                              {sorted.map((entry) => {
                                const colorIdx = allModelNames.indexOf(entry.modelo_ia) % MODEL_PALETTE.length;
                                const pct = maxV > 0 ? (entry.valor / maxV) * 100 : 0;
                                const isBest = entry.valor === bestV;
                                return (
                                  <div key={entry.modelo_ia} className="flex items-center gap-3">
                                    <div className="w-44 flex-shrink-0 text-right">
                                      <div className="text-sm font-medium text-slate-700 truncate">{entry.modelo_ia}</div>
                                      {entry.tarefa && (
                                        <span className={`text-xs px-1.5 py-0.5 rounded-full ${TAREFA_COLORS[entry.tarefa] || 'bg-slate-100 text-slate-500'}`}>
                                          {entry.tarefa}
                                        </span>
                                      )}
                                    </div>
                                    <div className="flex-1 bg-slate-100 rounded-full h-9 overflow-hidden">
                                      <div
                                        className={`h-full rounded-full flex items-center justify-end pr-3 bg-gradient-to-r ${MODEL_PALETTE[colorIdx]} transition-all duration-700`}
                                        style={{ width: `${Math.max(pct, 6)}%` }}
                                      >
                                        <span className="text-xs font-bold text-white drop-shadow-sm">{entry.valor}</span>
                                      </div>
                                    </div>
                                    {entry.precisao && (
                                      <span className="text-xs text-slate-400 flex-shrink-0 w-10">{entry.precisao}</span>
                                    )}
                                    {isBest ? (
                                      <span className="text-xs px-2 py-0.5 rounded-full font-bold bg-slate-800 text-white flex-shrink-0 w-14 text-center">melhor</span>
                                    ) : (
                                      <span className="w-14 flex-shrink-0" />
                                    )}
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* ── Comparison chart ── */}
                {compareData.length > 0 && compareFilter && (
                  <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
                    <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
                      <div>
                        <h3 className="text-lg font-bold text-slate-800">Comparação entre hardwares</h3>
                        <p className="text-sm text-slate-400 mt-0.5">
                          {compareFilter.modelo_ia} — {METRIC_LABELS[compareFilter.metrica] || compareFilter.metrica}
                          {isLowerBetter ? ' (menor = melhor)' : ' (maior = melhor)'}
                        </p>
                      </div>
                      {modelMetricOptions.length > 1 && (
                        <div className="relative">
                          <select
                            value={`${compareFilter.modelo_ia}|${compareFilter.metrica}`}
                            onChange={e => {
                              const [m, mt] = e.target.value.split('|');
                              handleCompareFilterChange(m, mt);
                            }}
                            className="appearance-none bg-slate-50 border border-slate-200 rounded-lg pl-3 pr-8 py-2 text-sm text-slate-700 focus:ring-2 focus:ring-cyan-400 outline-none cursor-pointer"
                          >
                            {modelMetricOptions.map(opt => (
                              <option key={`${opt.modelo_ia}|${opt.metrica}`} value={`${opt.modelo_ia}|${opt.metrica}`}>
                                {opt.modelo_ia} — {METRIC_LABELS[opt.metrica] || opt.metrica}
                              </option>
                            ))}
                          </select>
                          <ChevronDown size={14} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                        </div>
                      )}
                    </div>

                    {/* Bar chart */}
                    <div className="space-y-3">
                      {sortedCompare.map((item, idx) => {
                        const isThis = String(item.hardware_id) === String(id);
                        const isBest = parseFloat(item.valor) === bestVal;
                        const pct = maxVal > 0 ? (parseFloat(item.valor) / maxVal) * 100 : 0;
                        return (
                          <div key={item.hardware_id} className="flex items-center gap-3">
                            <div className={`w-44 text-sm truncate text-right flex-shrink-0 ${isThis ? 'font-bold text-slate-900' : 'text-slate-500'}`}>
                              {item.hardware_nome}
                            </div>
                            <div className="flex-1 bg-slate-100 rounded-full h-9 relative overflow-hidden">
                              <div
                                className={`h-full rounded-full flex items-center justify-end pr-3 transition-all duration-700 ${
                                  isThis
                                    ? 'bg-gradient-to-r from-cyan-400 to-cyan-600 shadow-sm shadow-cyan-200'
                                    : isBest
                                    ? 'bg-gradient-to-r from-emerald-300 to-emerald-500'
                                    : 'bg-gradient-to-r from-slate-200 to-slate-300'
                                }`}
                                style={{ width: `${Math.max(pct, 8)}%` }}
                              >
                                <span className={`text-xs font-bold ${isThis || isBest ? 'text-white' : 'text-slate-600'}`}>
                                  {item.valor}
                                </span>
                              </div>
                              {isThis && (
                                <div className="absolute right-2 top-1/2 -translate-y-1/2 w-1.5 h-1.5 rounded-full bg-cyan-500 opacity-0" />
                              )}
                            </div>
                            {item.precisao && (
                              <span className="text-xs text-slate-400 flex-shrink-0 w-10">{item.precisao}</span>
                            )}
                            {isThis && (
                              <span className="text-xs bg-cyan-100 text-cyan-700 font-bold px-2 py-0.5 rounded-full flex-shrink-0">você</span>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* ── Benchmark table ── */}
                <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                  <div className="px-6 py-4 border-b border-slate-100">
                    <h3 className="text-lg font-bold text-slate-800">Todos os resultados</h3>
                  </div>
                  {Object.entries(groupedBenchmarks).map(([modelName, rows]) => (
                    <div key={modelName}>
                      <div className="px-6 py-3 bg-slate-50 border-b border-slate-100 flex items-center gap-3">
                        <span className="font-semibold text-slate-700 text-sm">{modelName}</span>
                        {rows[0]?.tarefa && (
                          <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${TAREFA_COLORS[rows[0].tarefa] || 'bg-slate-100 text-slate-600'}`}>
                            {rows[0].tarefa}
                          </span>
                        )}
                      </div>
                      <div className="divide-y divide-slate-50">
                        {rows.map(b => (
                          <div key={b.id} className="px-6 py-3 flex items-center justify-between hover:bg-slate-50/50">
                            <div className="flex items-center gap-3">
                              <span className="text-slate-600 text-sm">{METRIC_LABELS[b.metrica] || b.metrica}</span>
                              {b.precisao && (
                                <span className="text-xs bg-slate-100 text-slate-500 px-2 py-0.5 rounded-full">{b.precisao}</span>
                              )}
                              {b.resolucao && (
                                <span className="text-xs text-slate-400">{b.resolucao}</span>
                              )}
                            </div>
                            <div className="flex items-center gap-3">
                              {b.notas && <span className="text-xs text-slate-400 italic hidden md:block">{b.notas}</span>}
                              <span className="text-lg font-black text-slate-800">
                                {b.valor}
                                <span className="text-xs font-normal text-slate-400 ml-1">{METRIC_LABELS[b.metrica]?.split('(')[1]?.replace(')', '') || ''}</span>
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* ── Examples Tab ── */}
        {activeTab === 'examples' && (
          <div className="bg-white rounded-xl shadow-lg p-8 animate-fade-in border border-slate-200">
            <h2 className="text-2xl font-bold text-slate-800 mb-6">Exemplos de Aplicação</h2>
            <div className="text-center py-16">
              <div className="bg-slate-100 rounded-full w-20 h-20 flex items-center justify-center mx-auto mb-4">
                <Brain size={40} className="text-slate-400" />
              </div>
              <p className="text-slate-600 text-lg mb-2">Exemplos em desenvolvimento</p>
              <p className="text-slate-400">Em breve: casos de uso reais, códigos e tutoriais!</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

const TabButton = ({ active, onClick, label }) => (
  <button
    onClick={onClick}
    className={`px-6 py-3 font-medium border-b-2 transition-all ${
      active
        ? 'border-cyan-500 text-cyan-600 bg-cyan-50'
        : 'border-transparent text-slate-600 hover:text-slate-800 hover:bg-slate-50'
    }`}
  >
    {label}
  </button>
);

const SpecCard = ({ icon, title, specs }) => (
  <div className="bg-white rounded-xl shadow-md p-6 border border-slate-200 hover:shadow-lg transition-shadow">
    <div className="flex items-center gap-3 mb-4">
      {icon}
      <h3 className="text-lg font-bold text-slate-800">{title}</h3>
    </div>
    <div className="space-y-3">
      {specs.length === 0 ? (
        <p className="text-slate-400 text-sm">Informação não disponível</p>
      ) : (
        specs.map((spec, idx) => (
          <div key={idx} className="flex justify-between items-center py-2 border-b border-slate-100 last:border-0">
            <span className="text-slate-600 text-sm">{spec.label}</span>
            <span className="text-slate-900 font-semibold text-right max-w-xs">{spec.value}</span>
          </div>
        ))
      )}
    </div>
  </div>
);

const StatCard = ({ label, value, sub, color, bg, border }) => (
  <div className={`${bg} border ${border} rounded-xl p-4`}>
    <div className={`text-2xl font-black ${color} mb-1`}>{value}</div>
    <div className="text-xs font-medium text-slate-600">{label}</div>
    {sub && <div className="text-xs text-slate-400 mt-0.5 truncate">{sub}</div>}
  </div>
);

export default HardwareDetailPage;
