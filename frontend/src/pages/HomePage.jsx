import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Brain, Search, Cpu } from 'lucide-react';

function HomePage() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
      <div className="bg-gradient-to-r from-blue-600 to-indigo-700 text-white py-20">
        <div className="max-w-6xl mx-auto px-6">
          <div className="flex items-center gap-3 mb-4">
            <Cpu size={48} />
            <h1 className="text-5xl font-bold">AI Hardware Selector</h1>
          </div>
          <p className="text-xl opacity-90 mb-8">
            Encontre o hardware ideal para seu projeto de IA embarcada
          </p>
          <div className="flex gap-4">
            <button 
              onClick={() => navigate('/login')}
              className="bg-white text-blue-600 px-8 py-3 rounded-lg font-semibold hover:bg-blue-50 transition flex items-center gap-2"
            >
              <Brain size={20} />
              Painel Admin
            </button>
            <button 
              className="bg-blue-500 text-white px-8 py-3 rounded-lg font-semibold hover:bg-blue-400 transition flex items-center gap-2"
            >
              <Search size={20} />
              Ver Catálogo
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-6 py-16">
        <h2 className="text-3xl font-bold mb-8 text-gray-800">Sistema em Desenvolvimento</h2>
        <p className="text-gray-600 text-lg">
          Em breve você poderá navegar pelo catálogo completo de hardwares para IA embarcada,
          comparar dispositivos, e usar nosso assistente inteligente para escolher o melhor hardware
          para seu projeto!
        </p>
      </div>
    </div>
  );
}

export default HomePage;