import React, { useState, useEffect, useRef } from 'react';
import { hardwareService } from '../../services/hardware.service';
import { benchmarkService } from '../../services/benchmark.service';
import { Plus, Trash2, Upload, FileText, CheckCircle2, AlertCircle, ChevronDown } from 'lucide-react';

const MODEL_PRESETS = [
  { label: 'YOLOv8n', tarefa: 'vision' },
  { label: 'YOLOv8s', tarefa: 'vision' },
  { label: 'YOLOv8m', tarefa: 'vision' },
  { label: 'MobileNetV2', tarefa: 'classification' },
  { label: 'ResNet-50', tarefa: 'classification' },
  { label: 'Whisper Tiny', tarefa: 'audio' },
  { label: 'Whisper Base', tarefa: 'audio' },
  { label: 'Phi-3 Mini', tarefa: 'llm' },
  { label: 'TinyLlama 1.1B', tarefa: 'llm' },
  { label: 'Gemma 2B', tarefa: 'llm' },
  { label: 'MobileNetV2 INT8', tarefa: 'tinyml' },
  { label: 'Personalizado...', tarefa: '' },
];

const METRIC_OPTIONS = [
  { value: 'fps', label: 'FPS (frames/segundo)' },
  { value: 'latencia_ms', label: 'Latência (ms)' },
  { value: 'tokens_por_segundo', label: 'Tokens/segundo' },
  { value: 'fator_tempo_real', label: 'Fator tempo real' },
  { value: 'acuracia_pct', label: 'Acurácia (%)' },
  { value: 'inferencias_por_segundo', label: 'Inferências/segundo' },
];

const TAREFA_OPTIONS = [
  { value: 'vision', label: 'Visão Computacional' },
  { value: 'audio', label: 'Processamento de Áudio' },
  { value: 'llm', label: 'LLM / SLM' },
  { value: 'classification', label: 'Classificação' },
  { value: 'tinyml', label: 'TinyML' },
];

const PRECISAO_OPTIONS = ['INT8', 'FP16', 'FP32', 'BF16', 'Misto'];

const BLANK = {
  hardware_id: '',
  modelo_ia: '',
  modelo_custom: '',
  tarefa: '',
  metrica: 'fps',
  valor: '',
  precisao: '',
  resolucao: '',
  notas: '',
};

function BenchmarkForm() {
  const [hardwares, setHardwares] = useState([]);
  const [benchmarks, setBenchmarks] = useState([]);
  const [form, setForm] = useState(BLANK);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState(null); // { type: 'ok'|'err', msg }
  const [csvText, setCsvText] = useState('');
  const [csvParsed, setCsvParsed] = useState([]);
  const [csvError, setCsvError] = useState('');
  const [csvHardwareId, setCsvHardwareId] = useState('');
  const [uploadingCsv, setUploadingCsv] = useState(false);
  const fileRef = useRef();
  const [activeTab, setActiveTab] = useState('form'); // 'form' | 'csv' | 'list'

  useEffect(() => {
    hardwareService.getAll().then(r => setHardwares(r.data)).catch(() => {});
    loadBenchmarks();
  }, []);

  const loadBenchmarks = async () => {
    try {
      const r = await benchmarkService.getAll();
      setBenchmarks(r.data);
    } catch {}
  };

  const flash = (type, msg) => {
    setFeedback({ type, msg });
    setTimeout(() => setFeedback(null), 4000);
  };

  const handleModelChange = (val) => {
    const preset = MODEL_PRESETS.find(m => m.label === val);
    setForm(f => ({
      ...f,
      modelo_ia: val === 'Personalizado...' ? '' : val,
      modelo_custom: val === 'Personalizado...' ? f.modelo_custom : '',
      tarefa: preset?.tarefa || f.tarefa,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.hardware_id || !form.metrica || form.valor === '') {
      flash('err', 'Preencha hardware, métrica e valor.');
      return;
    }
    const modeloIa = form.modelo_ia || form.modelo_custom;
    if (!modeloIa) { flash('err', 'Informe o modelo de IA.'); return; }
    setSaving(true);
    try {
      await benchmarkService.create({
        hardware_id: form.hardware_id,
        modelo_ia: modeloIa,
        tarefa: form.tarefa || null,
        metrica: form.metrica,
        valor: parseFloat(form.valor),
        precisao: form.precisao || null,
        resolucao: form.resolucao || null,
        notas: form.notas || null,
      });
      flash('ok', 'Benchmark salvo com sucesso!');
      setForm(f => ({ ...BLANK, hardware_id: f.hardware_id }));
      loadBenchmarks();
    } catch (err) {
      flash('err', err?.response?.data?.message || 'Erro ao salvar.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Deletar este benchmark?')) return;
    try {
      await benchmarkService.delete(id);
      loadBenchmarks();
    } catch {
      flash('err', 'Erro ao deletar.');
    }
  };

  // CSV parsing
  const parseCSV = (text) => {
    setCsvError('');
    const lines = text.trim().split('\n').filter(l => l.trim());
    if (lines.length < 2) { setCsvError('CSV precisa ter cabeçalho + pelo menos 1 linha.'); setCsvParsed([]); return; }
    const headers = lines[0].split(',').map(h => h.trim().toLowerCase());
    const required = ['modelo_ia', 'metrica', 'valor'];
    for (const r of required) {
      if (!headers.includes(r)) { setCsvError(`Coluna obrigatória ausente: ${r}`); setCsvParsed([]); return; }
    }
    const rows = [];
    for (let i = 1; i < lines.length; i++) {
      const cols = lines[i].split(',').map(c => c.trim());
      const row = {};
      headers.forEach((h, idx) => { row[h] = cols[idx] || ''; });
      if (!row.modelo_ia || !row.metrica || !row.valor) continue;
      rows.push(row);
    }
    if (rows.length === 0) { setCsvError('Nenhuma linha válida encontrada.'); setCsvParsed([]); return; }
    setCsvParsed(rows);
  };

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const text = ev.target.result;
      setCsvText(text);
      parseCSV(text);
    };
    reader.readAsText(file);
  };

  const handleCsvSubmit = async () => {
    if (!csvHardwareId) { flash('err', 'Selecione o hardware para os benchmarks.'); return; }
    if (csvParsed.length === 0) { flash('err', 'Nenhuma linha válida no CSV.'); return; }
    setUploadingCsv(true);
    try {
      const r = await benchmarkService.bulkCreate(csvHardwareId, csvParsed);
      flash('ok', r.data.message);
      setCsvText(''); setCsvParsed([]); setCsvHardwareId('');
      if (fileRef.current) fileRef.current.value = '';
      loadBenchmarks();
    } catch (err) {
      flash('err', err?.response?.data?.message || 'Erro ao importar CSV.');
    } finally {
      setUploadingCsv(false);
    }
  };

  const METRIC_LABEL = Object.fromEntries(METRIC_OPTIONS.map(m => [m.value, m.label]));
  const HW_MAP = Object.fromEntries(hardwares.map(h => [String(h.id), h.nome]));

  return (
    <div>
      {/* Feedback */}
      {feedback && (
        <div className={`flex items-center gap-2 p-3 rounded-lg mb-4 text-sm font-medium ${
          feedback.type === 'ok' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-red-50 text-red-700 border border-red-200'
        }`}>
          {feedback.type === 'ok' ? <CheckCircle2 size={16} /> : <AlertCircle size={16} />}
          {feedback.msg}
        </div>
      )}

      {/* Tabs */}
      <div className="flex border-b border-slate-200 mb-6">
        {[
          { key: 'form', label: 'Adicionar Benchmark' },
          { key: 'csv', label: 'Importar CSV' },
          { key: 'list', label: `Benchmarks (${benchmarks.length})` },
        ].map(tab => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`px-5 py-2.5 text-sm font-medium border-b-2 transition-colors ${
              activeTab === tab.key
                ? 'border-cyan-500 text-cyan-600'
                : 'border-transparent text-slate-500 hover:text-slate-700'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* ── Tab: Form ── */}
      {activeTab === 'form' && (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Hardware */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Hardware *</label>
              <select
                value={form.hardware_id}
                onChange={e => setForm(f => ({ ...f, hardware_id: e.target.value }))}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-cyan-400 focus:border-transparent outline-none"
                required
              >
                <option value="">Selecione o hardware...</option>
                {hardwares.map(hw => (
                  <option key={hw.id} value={hw.id}>{hw.nome}</option>
                ))}
              </select>
            </div>

            {/* Modelo de IA */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Modelo de IA *</label>
              <select
                value={MODEL_PRESETS.some(m => m.label === form.modelo_ia) ? form.modelo_ia : (form.modelo_custom ? 'Personalizado...' : '')}
                onChange={e => handleModelChange(e.target.value)}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-cyan-400 outline-none"
              >
                <option value="">Selecione...</option>
                {MODEL_PRESETS.map(m => (
                  <option key={m.label} value={m.label}>{m.label}</option>
                ))}
              </select>
              {(!form.modelo_ia || form.modelo_ia === '') && (
                <input
                  type="text"
                  placeholder="Nome do modelo personalizado"
                  value={form.modelo_custom}
                  onChange={e => setForm(f => ({ ...f, modelo_custom: e.target.value }))}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm mt-2 focus:ring-2 focus:ring-cyan-400 outline-none"
                />
              )}
            </div>

            {/* Tarefa */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Tarefa</label>
              <select
                value={form.tarefa}
                onChange={e => setForm(f => ({ ...f, tarefa: e.target.value }))}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-cyan-400 outline-none"
              >
                <option value="">Selecione...</option>
                {TAREFA_OPTIONS.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
              </select>
            </div>

            {/* Métrica */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Métrica *</label>
              <select
                value={form.metrica}
                onChange={e => setForm(f => ({ ...f, metrica: e.target.value }))}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-cyan-400 outline-none"
                required
              >
                {METRIC_OPTIONS.map(m => <option key={m.value} value={m.value}>{m.label}</option>)}
              </select>
            </div>

            {/* Valor */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Valor *</label>
              <input
                type="number"
                step="any"
                min="0"
                value={form.valor}
                onChange={e => setForm(f => ({ ...f, valor: e.target.value }))}
                placeholder="ex: 45.2"
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-cyan-400 outline-none"
                required
              />
            </div>

            {/* Precisão */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Precisão</label>
              <select
                value={form.precisao}
                onChange={e => setForm(f => ({ ...f, precisao: e.target.value }))}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-cyan-400 outline-none"
              >
                <option value="">Não especificado</option>
                {PRECISAO_OPTIONS.map(p => <option key={p} value={p}>{p}</option>)}
              </select>
            </div>

            {/* Resolução */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Resolução <span className="text-slate-400 font-normal">(ex: 640×640)</span></label>
              <input
                type="text"
                value={form.resolucao}
                onChange={e => setForm(f => ({ ...f, resolucao: e.target.value }))}
                placeholder="640x640"
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-cyan-400 outline-none"
              />
            </div>

            {/* Notas */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Notas</label>
              <input
                type="text"
                value={form.notas}
                onChange={e => setForm(f => ({ ...f, notas: e.target.value }))}
                placeholder="Observações opcionais"
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-cyan-400 outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="flex items-center gap-2 bg-cyan-500 hover:bg-cyan-400 text-white px-5 py-2.5 rounded-lg font-semibold text-sm transition-all disabled:opacity-50"
          >
            <Plus size={16} />
            {saving ? 'Salvando...' : 'Adicionar Benchmark'}
          </button>
        </form>
      )}

      {/* ── Tab: CSV ── */}
      {activeTab === 'csv' && (
        <div className="space-y-5">
          {/* Format example */}
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-4">
            <div className="flex items-center gap-2 text-slate-700 font-semibold text-sm mb-2">
              <FileText size={16} /> Formato do CSV
            </div>
            <pre className="text-xs text-slate-600 overflow-x-auto bg-white border border-slate-100 rounded p-3 leading-relaxed">
{`modelo_ia,tarefa,metrica,valor,precisao,resolucao,notas
YOLOv8n,vision,fps,45.2,INT8,640x640,
Whisper Tiny,audio,fator_tempo_real,1.4,FP16,,sem quantização
Phi-3 Mini,llm,tokens_por_segundo,8.3,FP16,,`}
            </pre>
            <p className="text-xs text-slate-400 mt-2">Colunas obrigatórias: <code className="bg-slate-100 px-1 rounded">modelo_ia</code>, <code className="bg-slate-100 px-1 rounded">metrica</code>, <code className="bg-slate-100 px-1 rounded">valor</code></p>
          </div>

          {/* Hardware selector */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Hardware destino *</label>
            <select
              value={csvHardwareId}
              onChange={e => setCsvHardwareId(e.target.value)}
              className="w-full max-w-sm border border-slate-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-cyan-400 outline-none"
            >
              <option value="">Selecione o hardware...</option>
              {hardwares.map(hw => (
                <option key={hw.id} value={hw.id}>{hw.nome}</option>
              ))}
            </select>
          </div>

          {/* File upload */}
          <div
            className="border-2 border-dashed border-slate-300 rounded-xl p-8 text-center cursor-pointer hover:border-cyan-400 hover:bg-cyan-50/30 transition-colors"
            onClick={() => fileRef.current?.click()}
          >
            <Upload size={28} className="mx-auto text-slate-400 mb-2" />
            <p className="text-slate-600 font-medium text-sm">Clique para selecionar arquivo CSV</p>
            <p className="text-slate-400 text-xs mt-1">ou arraste e solte aqui</p>
            <input ref={fileRef} type="file" accept=".csv,.txt" className="hidden" onChange={handleFileUpload} />
          </div>

          {csvError && (
            <div className="flex items-center gap-2 text-red-600 text-sm bg-red-50 border border-red-200 rounded-lg p-3">
              <AlertCircle size={15} /> {csvError}
            </div>
          )}

          {csvParsed.length > 0 && (
            <div>
              <p className="text-sm text-emerald-600 font-medium mb-2 flex items-center gap-1">
                <CheckCircle2 size={15} /> {csvParsed.length} linhas prontas para importar
              </p>
              <div className="overflow-x-auto max-h-48 border border-slate-200 rounded-lg">
                <table className="w-full text-xs">
                  <thead className="bg-slate-50 sticky top-0">
                    <tr>
                      {Object.keys(csvParsed[0]).map(k => (
                        <th key={k} className="px-3 py-2 text-left text-slate-600 font-medium whitespace-nowrap">{k}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {csvParsed.map((row, i) => (
                      <tr key={i}>
                        {Object.values(row).map((v, j) => (
                          <td key={j} className="px-3 py-1.5 text-slate-700 whitespace-nowrap">{v || '—'}</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <button
                onClick={handleCsvSubmit}
                disabled={uploadingCsv || !csvHardwareId}
                className="mt-3 flex items-center gap-2 bg-cyan-500 hover:bg-cyan-400 text-white px-5 py-2.5 rounded-lg font-semibold text-sm transition-all disabled:opacity-50"
              >
                <Upload size={16} />
                {uploadingCsv ? 'Importando...' : `Importar ${csvParsed.length} benchmarks`}
              </button>
            </div>
          )}
        </div>
      )}

      {/* ── Tab: List ── */}
      {activeTab === 'list' && (
        <div>
          {benchmarks.length === 0 ? (
            <p className="text-slate-400 text-sm text-center py-8">Nenhum benchmark cadastrado ainda.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-slate-50">
                  <tr>
                    <th className="px-4 py-3 text-left text-slate-600 font-medium">Hardware</th>
                    <th className="px-4 py-3 text-left text-slate-600 font-medium">Modelo IA</th>
                    <th className="px-4 py-3 text-left text-slate-600 font-medium">Tarefa</th>
                    <th className="px-4 py-3 text-left text-slate-600 font-medium">Métrica</th>
                    <th className="px-4 py-3 text-left text-slate-600 font-medium">Valor</th>
                    <th className="px-4 py-3 text-left text-slate-600 font-medium">Precisão</th>
                    <th className="px-4 py-3 text-left text-slate-600 font-medium">Ação</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {benchmarks.map(b => (
                    <tr key={b.id} className="hover:bg-slate-50">
                      <td className="px-4 py-2.5 text-slate-800 font-medium">{b.hardware_nome}</td>
                      <td className="px-4 py-2.5 text-slate-700">{b.modelo_ia}</td>
                      <td className="px-4 py-2.5 text-slate-500">{b.tarefa || '—'}</td>
                      <td className="px-4 py-2.5">
                        <span className="bg-slate-100 text-slate-700 px-2 py-0.5 rounded text-xs font-medium">
                          {METRIC_LABEL[b.metrica] || b.metrica}
                        </span>
                      </td>
                      <td className="px-4 py-2.5 font-bold text-cyan-600">{b.valor}</td>
                      <td className="px-4 py-2.5 text-slate-500">{b.precisao || '—'}</td>
                      <td className="px-4 py-2.5">
                        <button
                          onClick={() => handleDelete(b.id)}
                          className="text-red-400 hover:text-red-600 transition-colors"
                        >
                          <Trash2 size={15} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default BenchmarkForm;
