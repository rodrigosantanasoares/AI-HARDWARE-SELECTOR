import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Brain, Search, Cpu, DollarSign, Eye, Mic } from 'lucide-react';

function HomePage() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-blue-600 to-indigo-700 text-white py-20">
        <div className="max-w-6xl mx-auto px-6">
          <div className="flex items-center gap-3 mb-4">
            <Cpu size={48} />
            <h1 className="text-5xl font-bold">AI Hardware Selector</h1>
          </div>
          <p className="text-xl opacity-90 mb-8">
            Encontre o hardware ideal para seu projeto de IA embarcada através de dados reais e comparações detalhadas
          </p>
          <div className="flex gap-4">
            <button 
              onClick={() => navigate('/wizard')}
              className="bg-white text-blue-600 px-8 py-3 rounded-lg font-semibold hover:bg-blue-50 transition flex items-center gap-2"
            >
              <Brain size={20} />
              Qual Devo Escolher?
            </button>
            <button 
              onClick={() => navigate('/catalog')}
              className="bg-blue-500 text-white px-8 py-3 rounded-lg font-semibold hover:bg-blue-400 transition flex items-center gap-2"
            >
              <Search size={20} />
              Ver Catálogo Completo
            </button>
          </div>
        </div>
      </div>

      {/* Quick Categories */}
      <div className="max-w-6xl mx-auto px-6 py-16">
        <h2 className="text-3xl font-bold mb-8 text-gray-800">Navegue por Categoria</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <CategoryCard
            icon={<DollarSign size={32} />}
            title="Por Orçamento"
            description="Até $100, $100-$300, $300+"
            color="bg-green-500"
            onClick={() => navigate('/catalog')}
          />
          <CategoryCard
            icon={<Eye size={32} />}
            title="Visão Computacional"
            description="YOLO, detecção, tracking"
            color="bg-purple-500"
            onClick={() => navigate('/catalog')}
          />
          <CategoryCard
            icon={<Mic size={32} />}
            title="Processamento de Áudio"
            description="Whisper, STT, análise"
            color="bg-blue-500"
            onClick={() => navigate('/catalog')}
          />
          <CategoryCard
            icon={<Brain size={32} />}
            title="LLMs & SLMs"
            description="Modelos de linguagem"
            color="bg-indigo-500"
            onClick={() => navigate('/catalog')}
          />
        </div>
      </div>

      {/* Footer Link */}
      <div className="max-w-6xl mx-auto px-6 pb-16">
        <div className="bg-white rounded-lg shadow-sm p-6 text-center">
          <p className="text-gray-600 mb-4">
            Administrador? Acesse o painel para gerenciar hardwares
          </p>
          <button
            onClick={() => navigate('/login')}
            className="text-blue-600 hover:text-blue-700 font-semibold"
          >
            → Ir para Painel Admin
          </button>
        </div>
      </div>
    </div>
  );
}

const CategoryCard = ({ icon, title, description, color, onClick }) => (
  <div
    onClick={onClick}
    className="bg-white rounded-xl p-6 shadow-sm hover:shadow-md transition cursor-pointer border border-gray-100"
  >
    <div className={`${color} w-16 h-16 rounded-lg flex items-center justify-center text-white mb-4`}>
      {icon}
    </div>
    <h3 className="text-lg font-bold text-gray-800 mb-2">{title}</h3>
    <p className="text-sm text-gray-600">{description}</p>
  </div>
);

export default HomePage;