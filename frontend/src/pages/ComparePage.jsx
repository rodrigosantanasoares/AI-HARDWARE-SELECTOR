import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { ArrowLeft, BarChart3 } from 'lucide-react';
import { hardwareService } from '../services/hardware.service';

function ComparePage() {
  const navigate = useNavigate();
  const location = useLocation();
  const [hardwares, setHardwares] = useState([]);
  const [loading, setLoading] = useState(true);

  const selectedIds = location.state?.selectedIds || [];

  useEffect(() => {
    fetchHardwares();
  }, []);

  const fetchHardwares = async () => {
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
            <button
              onClick={() => navigate('/catalog')}
              className="flex items-center gap-2 text-gray-600 hover:text-gray-800"
            >
              <ArrowLeft size={20} />
              Voltar ao Catálogo
            </button>
          </div>
        </nav>
        <div className="text-center py-16">
          <BarChart3 size={64} className="mx-auto text-gray-300 mb-4" />
          <p className="text-gray-500 text-lg">Selecione pelo menos 2 dispositivos para comparar</p>
          <button
            onClick={() => navigate('/catalog')}
            className="mt-4 bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700"
          >
            Voltar ao Catálogo
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <button
            onClick={() => navigate('/catalog')}
            className="flex items-center gap-2 text-gray-600 hover:text-gray-800"
          >
            <ArrowLeft size={20} />
            Voltar ao Catálogo
          </button>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-6 py-8">
        <h1 className="text-3xl font-bold text-gray-800 mb-8">Comparação Detalhada</h1>

        {/* Comparison Table */}
        <div className="bg-white rounded-lg shadow-sm overflow-hidden mb-8">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Especificação</th>
                {hardwares.map(hw => (
                  <th key={hw.id} className="px-6 py-3 text-center text-sm font-semibold text-gray-700">
                    {hw.nome}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              <ComparisonRow label="Fabricante" values={hardwares.map(hw => hw.fabricante)} />
              <ComparisonRow label="Categoria" values={hardwares.map(hw => hw.categoria)} />
              <ComparisonRow label="Preço" values={hardwares.map(hw => `$${hw.preco_usd || 'N/A'}`)} highlight="lower" />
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

        <button
          onClick={() => navigate('/catalog')}
          className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700"
        >
          Voltar ao Catálogo
        </button>
      </div>
    </div>
  );
}

const ComparisonRow = ({ label, values, highlight }) => {
  const numericValues = values.map(v => {
    const num = parseFloat(v.replace(/[^0-9.]/g, ''));
    return isNaN(num) ? null : num;
  }).filter(v => v !== null);

  const getBestIndex = () => {
    if (!highlight || numericValues.length === 0) return -1;
    const best = highlight === 'higher' ? Math.max(...numericValues) : Math.min(...numericValues);
    return values.findIndex(v => parseFloat(v.replace(/[^0-9.]/g, '')) === best);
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

export default ComparePage;