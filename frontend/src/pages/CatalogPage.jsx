import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Eye, Mic, Brain, BarChart3, Filter, Cpu, Zap, ChevronRight, Search, X, Heart, SlidersHorizontal } from 'lucide-react';
import { hardwareService } from '../services/hardware.service';
import { useFavorites } from '../hooks/useFavorites';

const CATEGORIES = [
  {
    key: 'Mini PC',
    label: 'Mini PC',
    desc: 'Baseline de alto desempenho para comparação com SBCs',
    color: 'from-violet-500 to-purple-700',
    light: 'bg-violet-50 border-violet-200 text-violet-700',
  },
  {
    key: 'SBC',
    label: 'Single-Board Computers',
    desc: 'Computadores de placa única para IA embarcada',
    color: 'from-cyan-500 to-blue-600',
    light: 'bg-cyan-50 border-cyan-200 text-cyan-700',
  },
  {
    key: 'MCU',
    label: 'Microcontroladores',
    desc: 'Dispositivos de baixíssimo consumo para TinyML',
    color: 'from-emerald-500 to-teal-600',
    light: 'bg-emerald-50 border-emerald-200 text-emerald-700',
  },
  {
    key: 'Acelerador',
    label: 'Aceleradores Externos',
    desc: 'Módulos NPU/TPU para potencializar SBCs',
    color: 'from-orange-500 to-amber-600',
    light: 'bg-orange-50 border-orange-200 text-orange-700',
  },
];

const DOMAIN_TAGS = [
  { key: 'visao_computacional', label: 'Visão',  cls: 'bg-purple-100 text-purple-700 border-purple-200', icon: <Eye size={11} /> },
  { key: 'processamento_audio', label: 'Áudio',  cls: 'bg-blue-100 text-blue-700 border-blue-200',      icon: <Mic size={11} /> },
  { key: 'suporte_slm',         label: 'SLM',    cls: 'bg-indigo-100 text-indigo-700 border-indigo-200', icon: <Brain size={11} /> },
  { key: 'tinyml',              label: 'TinyML', cls: 'bg-emerald-100 text-emerald-700 border-emerald-200', icon: <Cpu size={11} /> },
];

const SORT_OPTIONS = [
  { value: 'default',    label: 'Padrão' },
  { value: 'price_asc',  label: 'Preço: menor primeiro' },
  { value: 'price_desc', label: 'Preço: maior primeiro' },
  { value: 'ram_desc',   label: 'RAM: maior primeiro' },
  { value: 'tops_desc',  label: 'NPU TOPS: maior primeiro' },
  { value: 'power_asc',  label: 'Consumo: menor primeiro' },
];

function sortHardwares(list, sort) {
  const s = [...list];
  switch (sort) {
    case 'price_asc':  return s.sort((a, b) => (a.preco_min_usd || 9999) - (b.preco_min_usd || 9999));
    case 'price_desc': return s.sort((a, b) => (b.preco_min_usd || 0) - (a.preco_min_usd || 0));
    case 'ram_desc':   return s.sort((a, b) => (b.ram_gb || 0) - (a.ram_gb || 0));
    case 'tops_desc':  return s.sort((a, b) => (b.npu_tops || 0) - (a.npu_tops || 0));
    case 'power_asc':  return s.sort((a, b) => (a.consumo_watts_max || 999) - (b.consumo_watts_max || 999));
    default:           return s;
  }
}

// ── Skeleton card ──────────────────────────────────────────────────────────────
function SkeletonCard() {
  return (
    <div className="bg-white rounded-2xl border-2 border-slate-200 overflow-hidden shadow-sm animate-pulse">
      <div className="h-44 bg-slate-200" />
      <div className="p-4 space-y-3">
        <div className="flex gap-2">
          <div className="h-6 w-20 bg-slate-200 rounded-lg" />
          <div className="h-6 w-16 bg-slate-200 rounded-lg" />
        </div>
        <div className="flex gap-1.5">
          <div className="h-5 w-14 bg-slate-100 rounded-full" />
          <div className="h-5 w-14 bg-slate-100 rounded-full" />
        </div>
        <div className="h-3 w-full bg-slate-100 rounded" />
        <div className="h-3 w-3/4 bg-slate-100 rounded" />
        <div className="h-9 w-full bg-slate-100 rounded-xl mt-1" />
      </div>
    </div>
  );
}

function CatalogPage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { toggle: toggleFav, isFavorite } = useFavorites();

  const [hardwares, setHardwares] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState([]);

  // Filters from URL
  const search   = searchParams.get('q') || '';
  const minRam   = parseInt(searchParams.get('ram') || '0', 10);
  const useCase  = searchParams.get('domain') || 'all';
  const needsNPU = searchParams.get('npu') === '1';
  const sort     = searchParams.get('sort') || 'default';

  const setParam = (key, value) => {
    setSearchParams(prev => {
      const next = new URLSearchParams(prev);
      if (!value || value === 'all' || value === '0' || value === 0 || value === 'default') {
        next.delete(key);
      } else {
        next.set(key, String(value));
      }
      return next;
    });
  };

  useEffect(() => { fetchHardwares(); }, []);

  const fetchHardwares = async () => {
    try {
      const res = await hardwareService.getAll();
      setHardwares(res.data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const filtered = useMemo(() => {
    let list = hardwares.filter(hw => {
      if (hw.ram_gb < minRam) return false;
      if (needsNPU && !hw.npu_dedicada) return false;
      if (useCase === 'vision' && !hw.visao_computacional) return false;
      if (useCase === 'audio'  && !hw.processamento_audio) return false;
      if (useCase === 'llm'    && !hw.suporte_slm) return false;
      if (useCase === 'tinyml' && !hw.tinyml) return false;
      if (search) {
        const q = search.toLowerCase();
        if (!hw.nome?.toLowerCase().includes(q) && !hw.fabricante?.toLowerCase().includes(q)) return false;
      }
      return true;
    });
    return sortHardwares(list, sort);
  }, [hardwares, minRam, needsNPU, useCase, search, sort]);

  const hasFilters = search || minRam > 0 || useCase !== 'all' || needsNPU || sort !== 'default';

  const resetFilters = () => setSearchParams({});

  const toggleSelect = (id) =>
    setSelected(s => s.includes(id) ? s.filter(x => x !== id) : [...s, id]);

  const totalShown = CATEGORIES.reduce((acc, cat) => {
    return acc + filtered.filter(hw => hw.categoria === cat.key).length;
  }, 0);

  return (
    <div className="min-h-screen bg-slate-50 pb-28">

      {/* ── Filter bar ── */}
      <div className="bg-white shadow-sm border-b border-slate-200 sticky top-16 z-10">
        <div className="max-w-7xl mx-auto px-6 py-3">
          <div className="flex flex-wrap items-center gap-3">

            {/* Search */}
            <div className="relative">
              <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Buscar por nome ou fabricante..."
                value={search}
                onChange={e => setParam('q', e.target.value)}
                className="pl-8 pr-8 py-1.5 border border-slate-300 rounded-lg text-sm bg-white focus:ring-2 focus:ring-cyan-500 focus:border-transparent w-56 transition"
              />
              {search && (
                <button
                  onClick={() => setParam('q', '')}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  <X size={13} />
                </button>
              )}
            </div>

            <div className="flex items-center gap-2 text-slate-600">
              <Filter size={16} />
            </div>

            <select
              className="border border-slate-300 rounded-lg px-3 py-1.5 text-sm bg-white focus:ring-2 focus:ring-cyan-500 focus:border-transparent"
              value={minRam}
              onChange={e => setParam('ram', e.target.value)}
            >
              <option value="0">Qualquer RAM</option>
              <option value="4">4 GB+</option>
              <option value="8">8 GB+</option>
              <option value="16">16 GB+</option>
            </select>

            <select
              className="border border-slate-300 rounded-lg px-3 py-1.5 text-sm bg-white focus:ring-2 focus:ring-cyan-500 focus:border-transparent"
              value={useCase}
              onChange={e => setParam('domain', e.target.value)}
            >
              <option value="all">Todos os domínios</option>
              <option value="vision">Visão Computacional</option>
              <option value="audio">Processamento de Áudio</option>
              <option value="llm">LLMs / SLMs</option>
              <option value="tinyml">TinyML</option>
            </select>

            <label className="flex items-center gap-2 cursor-pointer text-sm text-slate-700 select-none">
              <input
                type="checkbox"
                checked={needsNPU}
                onChange={e => setParam('npu', e.target.checked ? '1' : '')}
                className="w-4 h-4 text-cyan-600 rounded"
              />
              Apenas com NPU
            </label>

            {/* Sort */}
            <div className="flex items-center gap-1.5">
              <SlidersHorizontal size={15} className="text-slate-400" />
              <select
                className="border border-slate-300 rounded-lg px-3 py-1.5 text-sm bg-white focus:ring-2 focus:ring-cyan-500 focus:border-transparent"
                value={sort}
                onChange={e => setParam('sort', e.target.value)}
              >
                {SORT_OPTIONS.map(o => (
                  <option key={o.value} value={o.value}>{o.label}</option>
                ))}
              </select>
            </div>

            {hasFilters && (
              <button onClick={resetFilters} className="text-sm text-cyan-600 hover:text-cyan-700 font-medium underline underline-offset-2 flex items-center gap-1">
                <X size={13} /> Limpar
              </button>
            )}

            <div className="ml-auto flex items-center gap-2 text-sm text-slate-500">
              <span className="font-semibold text-slate-800">{totalShown}</span> dispositivos
            </div>
          </div>
        </div>
      </div>

      {/* ── Content ── */}
      <div className="max-w-7xl mx-auto px-6 py-10 space-y-14">
        {loading ? (
          // Skeleton loaders
          CATEGORIES.map(cat => (
            <section key={cat.key}>
              <div className="flex items-center gap-4 mb-6">
                <div className="w-10 h-10 bg-slate-200 rounded-xl animate-pulse" />
                <div className="space-y-1">
                  <div className="h-5 w-40 bg-slate-200 rounded animate-pulse" />
                  <div className="h-3 w-60 bg-slate-100 rounded animate-pulse" />
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {[1, 2, 3].map(n => <SkeletonCard key={n} />)}
              </div>
            </section>
          ))
        ) : totalShown === 0 ? (
          <div className="text-center py-24">
            <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-5">
              <Search size={32} className="text-slate-300" />
            </div>
            <h3 className="text-xl font-bold text-slate-700 mb-2">Nenhum resultado encontrado</h3>
            <p className="text-slate-400 text-sm mb-5">Tente ajustar os filtros ou a busca.</p>
            <button onClick={resetFilters} className="bg-cyan-500 text-white px-5 py-2 rounded-xl text-sm font-semibold hover:bg-cyan-400 transition">
              Limpar filtros
            </button>
          </div>
        ) : (
          CATEGORIES.map(cat => {
            const items = filtered.filter(hw => hw.categoria === cat.key);
            if (items.length === 0) return null;

            return (
              <section key={cat.key}>
                <div className="flex items-center gap-4 mb-6">
                  <div className={`bg-gradient-to-r ${cat.color} p-2.5 rounded-xl shadow-md`}>
                    <Cpu size={20} className="text-white" />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-slate-800">{cat.label}</h2>
                    <p className="text-sm text-slate-500">{cat.desc}</p>
                  </div>
                  <span className={`ml-auto text-xs font-semibold px-3 py-1 rounded-full border ${cat.light}`}>
                    {items.length} {items.length === 1 ? 'dispositivo' : 'dispositivos'}
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                  {items.map(hw => (
                    <HardwareCard
                      key={hw.id}
                      hardware={hw}
                      catColor={cat.color}
                      isSelected={selected.includes(hw.id)}
                      isFavorite={isFavorite(hw.id)}
                      onSelect={() => toggleSelect(hw.id)}
                      onFavorite={() => toggleFav(hw.id)}
                      onNavigate={() => navigate(`/hardware/${hw.id}`)}
                    />
                  ))}
                </div>
              </section>
            );
          })
        )}
      </div>

      {/* ── Floating compare bar ── */}
      {selected.length > 0 && (
        <div className="fixed bottom-0 left-0 right-0 z-40 animate-fade-in">
          <div className="max-w-7xl mx-auto px-6 pb-4">
            <div className="bg-slate-900 text-white rounded-2xl shadow-2xl px-5 py-3 flex items-center gap-4 border border-slate-700">
              <div className="flex items-center gap-2 flex-1 flex-wrap">
                <BarChart3 size={18} className="text-cyan-400 flex-shrink-0" />
                <span className="text-sm font-semibold">
                  {selected.length} {selected.length === 1 ? 'dispositivo selecionado' : 'dispositivos selecionados'}
                </span>
                {selected.length < 2 && (
                  <span className="text-xs text-slate-400">(selecione ao menos 2 para comparar)</span>
                )}
              </div>
              <button
                onClick={() => setSelected([])}
                className="text-slate-400 hover:text-white transition p-1 rounded-lg hover:bg-slate-800"
              >
                <X size={16} />
              </button>
              <button
                onClick={() => selected.length >= 2 && navigate('/compare', { state: { selectedIds: selected } })}
                disabled={selected.length < 2}
                className={`px-5 py-2 rounded-xl text-sm font-semibold flex items-center gap-2 transition-all flex-shrink-0 ${
                  selected.length >= 2
                    ? 'bg-cyan-500 hover:bg-cyan-400 text-white shadow-lg shadow-cyan-500/30'
                    : 'bg-slate-700 text-slate-500 cursor-not-allowed'
                }`}
              >
                <BarChart3 size={15} /> Comparar →
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ── HardwareCard ───────────────────────────────────────────────────────────────
function HardwareCard({ hardware: hw, catColor, isSelected, isFavorite, onSelect, onFavorite, onNavigate }) {
  const imageUrl = hw.image_url
    ? hardwareService.getImageUrl(hw.image_url)
    : 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=400&h=300&fit=crop';

  const activeDomains = DOMAIN_TAGS.filter(d => hw[d.key]);

  return (
    <div
      className={`bg-white rounded-2xl border-2 overflow-hidden shadow-sm hover:shadow-lg transition-all duration-300 flex flex-col ${
        isSelected ? 'border-cyan-500 shadow-cyan-200' : 'border-slate-200 hover:border-slate-300'
      }`}
    >
      {/* Image */}
      <div className="relative overflow-hidden cursor-pointer" onClick={onNavigate}>
        <img
          src={imageUrl}
          alt={hw.nome}
          loading="lazy"
          className="w-full h-44 object-cover hover:scale-105 transition-transform duration-300"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />

        {/* NPU badge */}
        {hw.npu_dedicada && (
          <span className="absolute top-3 left-3 bg-cyan-500 text-white text-xs font-bold px-2.5 py-1 rounded-full shadow">
            {hw.npu_tops ? `${hw.npu_tops} TOPS` : 'NPU'}
          </span>
        )}

        {/* Favorite button */}
        <button
          onClick={e => { e.stopPropagation(); onFavorite(); }}
          className={`absolute top-3 right-12 p-1.5 rounded-full shadow transition-all ${
            isFavorite ? 'bg-red-500 text-white' : 'bg-white/90 text-slate-400 hover:text-red-500 hover:bg-white'
          }`}
          title={isFavorite ? 'Remover dos favoritos' : 'Adicionar aos favoritos'}
        >
          <Heart size={13} fill={isFavorite ? 'currentColor' : 'none'} />
        </button>

        {/* Select button */}
        <button
          onClick={e => { e.stopPropagation(); onSelect(); }}
          className={`absolute top-3 right-3 text-xs font-semibold px-3 py-1 rounded-full shadow transition-all ${
            isSelected ? 'bg-cyan-500 text-white' : 'bg-white/90 text-slate-700 hover:bg-white'
          }`}
        >
          {isSelected ? '✓' : '+'}
        </button>

        {/* Name overlay */}
        <div className="absolute bottom-0 left-0 right-0 p-4">
          <h3 className="text-white font-bold text-base leading-tight drop-shadow">{hw.nome}</h3>
          <p className="text-slate-300 text-xs mt-0.5">{hw.fabricante}</p>
        </div>
      </div>

      {/* Body */}
      <div className="p-4 flex flex-col gap-3 flex-1">

        {/* Specs */}
        <div className="flex flex-wrap gap-2">
          {hw.npu_tops && (
            <span className="flex items-center gap-1 bg-cyan-50 text-cyan-700 border border-cyan-200 px-2.5 py-1 rounded-lg text-xs font-semibold">
              <Zap size={11} /> {hw.npu_tops} TOPS
            </span>
          )}
          {hw.ram_gb && (
            <span className="bg-purple-50 text-purple-700 border border-purple-200 px-2.5 py-1 rounded-lg text-xs font-semibold">
              {hw.ram_gb} GB RAM
            </span>
          )}
          {hw.memoria_sram_kb && (
            <span className="bg-purple-50 text-purple-700 border border-purple-200 px-2.5 py-1 rounded-lg text-xs font-semibold">
              {hw.memoria_sram_kb} KB SRAM
            </span>
          )}
          {hw.consumo_watts_max && (
            <span className="bg-amber-50 text-amber-700 border border-amber-200 px-2.5 py-1 rounded-lg text-xs font-semibold">
              {hw.consumo_watts_max} W
            </span>
          )}
          {hw.gpu_arquitetura && (
            <span className="bg-slate-100 text-slate-600 border border-slate-200 px-2.5 py-1 rounded-lg text-xs font-semibold">
              {hw.gpu_arquitetura}
            </span>
          )}
        </div>

        {/* Domain tags */}
        {activeDomains.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {activeDomains.map(d => (
              <span key={d.key} className={`flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-full border ${d.cls}`}>
                {d.icon} {d.label}
              </span>
            ))}
          </div>
        )}

        {/* Description */}
        {hw.melhor_aplicacao && (
          <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed border-t border-slate-100 pt-2">
            {hw.melhor_aplicacao}
          </p>
        )}

        {/* CTA */}
        <button
          onClick={onNavigate}
          className="mt-auto flex items-center justify-center gap-1 w-full py-2 rounded-xl text-sm font-medium text-cyan-600 hover:text-white hover:bg-cyan-500 border border-cyan-200 hover:border-cyan-500 transition-all"
        >
          Ver especificações <ChevronRight size={14} />
        </button>
      </div>
    </div>
  );
}

export default CatalogPage;
