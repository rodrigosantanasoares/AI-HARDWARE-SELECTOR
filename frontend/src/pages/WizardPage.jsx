import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Eye, Mic, Brain, ArrowLeft } from 'lucide-react';
import { hardwareService } from '../services/hardware.service';

function WizardPage() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [hardwares, setHardwares] = useState([]);
  const [answers, setAnswers] = useState({
    budget: null,
    useCase: null,
    powerConstraint: null,
    needsNPU: null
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
    }
  };

  const getRecommendations = () => {
    return hardwares
      .filter(hw => {
        if (answers.budget && hw.preco_usd > answers.budget) return false;
        if (answers.useCase === 'vision' && !hw.visao_computacional) return false;
        if (answers.useCase === 'audio' && !hw.processamento_audio) return false;
        if (answers.useCase === 'llm' && !hw.suporte_slm) return false;
        if (answers.needsNPU === 'yes' && !hw.npu_dedicada) return false;
        if (answers.powerConstraint === 'low' && hw.consumo_watts_max > 10) return false;
        return true;
      })
      .sort((a, b) => {
        const scoreA = (a.npu_tops || 0) - (a.preco_usd || 0) / 100;
        const scoreB = (b.npu_tops || 0) - (b.preco_usd || 0) / 100;
        return scoreB - scoreA;
      });
  };

  if (step === 5) {
    const recommendations = getRecommendations();
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 py-16">
        <div className="max-w-4xl mx-auto px-6">
          <div className="bg-white rounded-2xl shadow-xl p-8">
            <h2 className="text-3xl font-bold text-gray-800 mb-6">Recomendações para Você</h2>
            
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-8">
              <h3 className="font-semibold text-blue-900 mb-2">Baseado nas suas respostas:</h3>
              <ul className="text-sm text-blue-800 space-y-1">
                <li>• Orçamento: até ${answers.budget}</li>
                <li>• Caso de uso: {answers.useCase === 'vision' ? 'Visão Computacional' : answers.useCase === 'audio' ? 'Áudio' : 'LLMs'}</li>
                <li>• NPU necessária: {answers.needsNPU === 'yes' ? 'Sim' : 'Não obrigatória'}</li>
                <li>• Consumo: {answers.powerConstraint === 'low' ? 'Baixo (<10W)' : 'Normal'}</li>
              </ul>
            </div>

            {recommendations.length === 0 ? (
              <p className="text-gray-600 text-center py-8">Nenhum hardware encontrado com esses critérios. Tente ajustar suas preferências.</p>
            ) : (
              <div className="space-y-4">
                {recommendations.slice(0, 3).map((hw, idx) => (
                  <div key={hw.id} className="border border-gray-200 rounded-lg p-6 hover:shadow-md transition">
                    <div className="flex items-start gap-4">
                      {idx === 0 && (
                        <div className="bg-yellow-400 text-yellow-900 px-3 py-1 rounded-full text-xs font-bold">
                          MELHOR ESCOLHA
                        </div>
                      )}
                    </div>
                    <div className="flex items-center gap-4 mt-2">
                      <img 
                        src={hw.image_url ? hardwareService.getImageUrl(hw.image_url) : 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=200&h=200&fit=crop'} 
                        alt={hw.nome} 
                        className="w-24 h-24 object-cover rounded-lg" 
                      />
                      <div className="flex-1">
                        <h4 className="text-xl font-bold text-gray-800">{hw.nome}</h4>
                        <p className="text-gray-600">{hw.fabricante}</p>
                        <div className="flex gap-4 mt-2 text-sm">
                          <span className="text-green-600 font-semibold">${hw.preco_usd}</span>
                          {hw.ram_gb && <span className="text-gray-600">{hw.ram_gb}GB RAM</span>}
                          {hw.npu_tops && <span className="text-blue-600">{hw.npu_tops} TOPS</span>}
                        </div>
                      </div>
                    </div>
                    <p className="text-sm text-gray-600 mt-4">
                      {idx === 0 ? '🏆 Melhor equilíbrio entre performance e custo para seu caso de uso' :
                       idx === 1 ? '👍 Ótima alternativa com bom custo-benefício' :
                       '✓ Opção viável para seu projeto'}
                    </p>
                  </div>
                ))}
              </div>
            )}

            <div className="flex gap-4 mt-8">
              <button
                onClick={() => {
                  setStep(1);
                  setAnswers({});
                }}
                className="flex-1 bg-gray-200 text-gray-700 px-6 py-3 rounded-lg font-semibold hover:bg-gray-300"
              >
                Refazer Consulta
              </button>
              <button
                onClick={() => navigate('/catalog')}
                className="flex-1 bg-blue-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-blue-700"
              >
                Ver Todos os Dispositivos
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 py-16">
      <div className="max-w-2xl mx-auto px-6">
        <button
          onClick={() => navigate('/')}
          className="flex items-center gap-2 text-gray-600 hover:text-gray-800 mb-6"
        >
          <ArrowLeft size={20} />
          Voltar
        </button>

        <div className="bg-white rounded-2xl shadow-xl p-8">
          {/* Progress */}
          <div className="mb-8">
            <div className="flex justify-between mb-2">
              <span className="text-sm font-medium text-gray-700">Passo {step} de 4</span>
              <span className="text-sm text-gray-500">{Math.round((step / 4) * 100)}%</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                style={{ width: `${(step / 4) * 100}%` }}
              />
            </div>
          </div>

          {/* Questions */}
          {step === 1 && (
            <div>
              <h2 className="text-2xl font-bold text-gray-800 mb-2">Qual é o seu orçamento?</h2>
              <p className="text-gray-600 mb-6">Isso nos ajuda a filtrar as opções mais adequadas</p>
              <div className="space-y-3">
                {[
                  { label: 'Até $100 (Entrada)', value: 100 },
                  { label: '$100 - $300 (Intermediário)', value: 300 },
                  { label: '$300 - $500 (Avançado)', value: 500 },
                  { label: 'Acima de $500 (Premium)', value: 1000 }
                ].map(option => (
                  <button
                    key={option.value}
                    onClick={() => {
                      setAnswers({...answers, budget: option.value});
                      setStep(2);
                    }}
                    className="w-full text-left px-6 py-4 border-2 border-gray-200 rounded-lg hover:border-blue-500 hover:bg-blue-50 transition"
                  >
                    <span className="font-medium text-gray-800">{option.label}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {step === 2 && (
            <div>
              <h2 className="text-2xl font-bold text-gray-800 mb-2">Qual o principal caso de uso?</h2>
              <p className="text-gray-600 mb-6">Selecione a aplicação principal do seu projeto</p>
              <div className="space-y-3">
                {[
                  { label: 'Visão Computacional (YOLO, Detecção)', value: 'vision', icon: <Eye /> },
                  { label: 'Processamento de Áudio (Whisper, STT)', value: 'audio', icon: <Mic /> },
                  { label: 'LLMs/SLMs (Modelos de Linguagem)', value: 'llm', icon: <Brain /> }
                ].map(option => (
                  <button
                    key={option.value}
                    onClick={() => {
                      setAnswers({...answers, useCase: option.value});
                      setStep(3);
                    }}
                    className="w-full text-left px-6 py-4 border-2 border-gray-200 rounded-lg hover:border-blue-500 hover:bg-blue-50 transition flex items-center gap-4"
                  >
                    <div className="text-blue-600">{option.icon}</div>
                    <span className="font-medium text-gray-800">{option.label}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {step === 3 && (
            <div>
              <h2 className="text-2xl font-bold text-gray-800 mb-2">Consumo de energia é uma preocupação?</h2>
              <p className="text-gray-600 mb-6">Projetos portáteis ou com bateria precisam de baixo consumo</p>
              <div className="space-y-3">
                {[
                  { label: 'Sim, preciso de baixo consumo (<10W)', value: 'low' },
                  { label: 'Moderado (10-20W)', value: 'medium' },
                  { label: 'Não é uma preocupação', value: 'high' }
                ].map(option => (
                  <button
                    key={option.value}
                    onClick={() => {
                      setAnswers({...answers, powerConstraint: option.value});
                      setStep(4);
                    }}
                    className="w-full text-left px-6 py-4 border-2 border-gray-200 rounded-lg hover:border-blue-500 hover:bg-blue-50 transition"
                  >
                    <span className="font-medium text-gray-800">{option.label}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {step === 4 && (
            <div>
              <h2 className="text-2xl font-bold text-gray-800 mb-2">Precisa de NPU dedicada?</h2>
              <p className="text-gray-600 mb-6">NPU acelera significativamente inferências de IA</p>
              <div className="space-y-3">
                {[
                  { label: 'Sim, é essencial', value: 'yes' },
                  { label: 'Seria bom ter, mas não é obrigatório', value: 'maybe' },
                  { label: 'Não necessário', value: 'no' }
                ].map(option => (
                  <button
                    key={option.value}
                    onClick={() => {
                      setAnswers({...answers, needsNPU: option.value});
                      setStep(5);
                    }}
                    className="w-full text-left px-6 py-4 border-2 border-gray-200 rounded-lg hover:border-blue-500 hover:bg-blue-50 transition"
                  >
                    <span className="font-medium text-gray-800">{option.label}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {step > 1 && step < 5 && (
            <button
              onClick={() => setStep(step - 1)}
              className="mt-6 text-gray-600 hover:text-gray-800 font-medium"
            >
              ← Voltar
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export default WizardPage;