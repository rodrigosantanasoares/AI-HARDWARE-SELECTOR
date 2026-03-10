import React, { useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import { LogOut, Settings } from 'lucide-react';

function AdminDashboard() {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
          <h1 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
            <Settings size={24} />
            Painel Admin
          </h1>
          <div className="flex items-center gap-4">
            <span className="text-gray-600">Olá, {user?.nome || user?.email}</span>
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 bg-red-500 text-white px-4 py-2 rounded-lg hover:bg-red-600"
            >
              <LogOut size={18} />
              Sair
            </button>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="bg-white rounded-lg shadow-sm p-8">
          <h2 className="text-2xl font-bold text-gray-800 mb-4">
            Bem-vindo ao Painel Administrativo! 🎉
          </h2>
          <p className="text-gray-600 mb-6">
            Você está autenticado como administrador. Em breve você poderá:
          </p>
          <ul className="space-y-2 text-gray-700">
            <li>✅ Adicionar novos hardwares com fotos</li>
            <li>✅ Editar especificações técnicas</li>
            <li>✅ Upload de benchmarks</li>
            <li>✅ Gerenciar catálogo completo</li>
          </ul>

          <div className="mt-8 p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <p className="text-sm text-blue-800">
              <strong>Próximo passo:</strong> Vamos conectar o banco de dados PostgreSQL
              para começar a adicionar hardwares!
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default AdminDashboard;