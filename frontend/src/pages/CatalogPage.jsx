import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Eye, Mic, Brain, BarChart3 } from 'lucide-react';
import { hardwareService } from '../services/hardware.service';

function CatalogPage() {
  const navigate = useNavigate();
  const [hardwares, setHardwares] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedHardware, setSelectedHardware] = useState([]);
  const [filters, setFilters] = useState({
    maxPrice: 1000,
    minRam: 0,
    useCase: 'all',
    needsNPU: false
  });

  useEffect(() => {
    fetchHardwares();
  }, []);

  const fetchHardwares = async () => {
    try {
      const response = await hardwareService.getAll();
      setHardwares(response.data);
    } catch (error) {
      console.error('Erro ao buscar hardwares:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredHardware = hardwares.filter(hw => {
    if (hw.preco_usd > filters.maxPrice) return false;
    if (hw.ram_gb < filters.minRam) return false;
    if (filters.needsNPU && !hw.npu_dedicada) return false;
    if (filters.useCase === 'vision' && !hw.visao_computacional) return false;
    if (filters.useCase === 'audio' && !hw.processamento_audio) return false;
    if (filters.useCase === 'llm' && !hw.suporte_slm) return false;
    return true;
  });

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <button
            onClick={() => navigate('/')}
            className="flex items-center gap-2 text-gray-600 hover:text-gray-800"
          >
            <ArrowLeft size={20} />
            Voltar
          </button>
        </div>
      </nav>

      <div className="bg-white shadow-sm border-b sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <h1 className="text-2xl font-bold text-gray-800 mb-4">Catálogo de Hardware</h1>
          
          {/* Filters */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Orçamento Máximo</label>
              <select 
                className="w-full border border-gray-300 rounded-lg px-3 py-2"
                value={filters.maxPrice}
                onChange={(e) => setFilters({...filters, maxPrice: parseInt(e.target.value)})}
              >
                <option value="1000">Sem limite</option>
                <option value="100">Até $100</option>
                <option value="300">Até $300</option>
                <option value="500">Até $500</option>
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">RAM Mínima</label>
              <select 
                className="w-full border border-gray-300 rounded-lg px-3 py-2"
                value={filters.minRam}
                onChange={(e) => setFilters({...filters, minRam: parseInt(e.target.value)})}
              >
                <option value="0">Qualquer</option>
                <option value="4">4GB+</option>
                <option value="8">8GB+</option>
                <option value="16">16GB+</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Caso de Uso</label>
              <select 
                className="w-full border border-gray-300 rounded-lg px-3 py-2"
                value={filters.useCase}
                onChange={(e) => setFilters({...filters, useCase: e.target.value})}
              >
                <option value="all">Todos</option>
                <option value="vision">Visão Computacional</option>
                <option value="audio">Áudio</option>
                <option value="llm">LLMs/SLMs</option>
              </select>
            </div>

            <div className="flex items-end">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={filters.needsNPU}
                  onChange={(e) => setFilters({...filters, needsNPU: e.target.checked})}
                  className="w-4 h-4 text-blue-600"
                />
                <span className="text-sm font-medium text-gray-700">Apenas com NPU</span>
              </label>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="flex justify-between items-center mb-6">
          <p className="text-gray-600">{filteredHardware.length} dispositivos encontrados</p>
          <button
            onClick={() => navigate('/compare', { state: { selectedIds: selectedHardware } })}
            disabled={selectedHardware.length < 2}
            className={`px-4 py-2 rounded-lg font-medium flex items-center gap-2 ${
              selectedHardware.length >= 2
                ? 'bg-blue-600 text-white hover:bg-blue-700'
                : 'bg-gray-200 text-gray-400 cursor-not-allowed'
            }`}
          >
            <BarChart3 size={18} />
            Comparar ({selectedHardware.length})
          </button>
        </div>

        {loading ? (
          <div className="text-center py-16">
            <p className="text-gray-500">Carregando hardwares...</p>
          </div>
        ) : filteredHardware.length === 0 ? (
          <div className="text-center py-16">
            <p className="text-gray-500">Nenhum hardware encontrado com esses filtros.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredHardware.map(hw => (
              <HardwareCard
                key={hw.id}
                hardware={hw}
                isSelected={selectedHardware.includes(hw.id)}
                onSelect={() => {
                  if (selectedHardware.includes(hw.id)) {
                    setSelectedHardware(selectedHardware.filter(id => id !== hw.id));
                  } else {
                    setSelectedHardware([...selectedHardware, hw.id]);
                  }
                }}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

const HardwareCard = ({ hardware, isSelected, onSelect }) => {
  const imageUrl = hardware.image_url 
    ? hardwareService.getImageUrl(hardware.image_url)
    : 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=400&h=300&fit=crop';

  return (
    <div
      className={`bg-white rounded-lg shadow-sm hover:shadow-md transition border-2 overflow-hidden ${
        isSelected ? 'border-blue-500' : 'border-transparent'
      }`}
    >
      <div className="relative">
        <img src={imageUrl} alt={hardware.nome} className="w-full h-48 object-cover" />
        <div className="absolute top-3 right-3">
          <button
            onClick={onSelect}
            className={`px-3 py-1 rounded-full text-xs font-semibold ${
              isSelected
                ? 'bg-blue-600 text-white'
                : 'bg-white text-gray-700 border border-gray-300'
            }`}
          >
            {isSelected ? '✓ Selecionado' : 'Selecionar'}
          </button>
        </div>
      </div>
      
      <div className="p-4">
        <h3 className="text-lg font-bold text-gray-800 mb-1">{hardware.nome}</h3>
        <p className="text-sm text-gray-600 mb-3">{hardware.fabricante}</p>
        
        <div className="flex flex-wrap gap-2 mb-3">
          {hardware.npu_tops && (
            <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded text-xs font-medium">
              {hardware.npu_tops} TOPS
            </span>
          )}
          {hardware.ram_gb && (
            <span className="bg-gray-100 text-gray-800 px-2 py-1 rounded text-xs font-medium">
              {hardware.ram_gb}GB RAM
            </span>
          )}
          {hardware.consumo_watts_max && (
            <span className="bg-green-100 text-green-800 px-2 py-1 rounded text-xs font-medium">
              {hardware.consumo_watts_max}W
            </span>
          )}
        </div>

        <div className="flex items-center justify-between pt-3 border-t">
          <span className="text-2xl font-bold text-blue-600">
            ${hardware.preco_usd || 'N/A'}
          </span>
          <div className="flex gap-1">
            {hardware.visao_computacional && <Eye size={16} className="text-purple-500" title="Visão" />}
            {hardware.processamento_audio && <Mic size={16} className="text-blue-500" title="Áudio" />}
            {hardware.suporte_slm && <Brain size={16} className="text-indigo-500" title="LLM" />}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CatalogPage;