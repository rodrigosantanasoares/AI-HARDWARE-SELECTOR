import React, { useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { AuthContext } from '../../context/AuthContext';
import { hardwareService } from '../../services/hardware.service';
import { LogOut, Settings, Plus, Edit, Trash2, BarChart2, AlertTriangle } from 'lucide-react';
import HardwareForm from './HardwareForm';
import BenchmarkForm from './BenchmarkForm';

function AdminDashboard() {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const [hardwares, setHardwares] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingHardware, setEditingHardware] = useState(null);
  const [activeSection, setActiveSection] = useState('hardware');
  const [confirmDelete, setConfirmDelete] = useState(null); // id to delete

  useEffect(() => { fetchHardwares(); }, []);

  const fetchHardwares = async () => {
    try {
      const response = await hardwareService.getAll();
      setHardwares(response.data);
    } catch {
      toast.error('Erro ao carregar hardwares.');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const handleDelete = async (id) => {
    setConfirmDelete(null);
    const t = toast.loading('Deletando hardware...');
    try {
      await hardwareService.delete(id);
      toast.success('Hardware deletado com sucesso!', { id: t });
      fetchHardwares();
    } catch {
      toast.error('Erro ao deletar hardware.', { id: t });
    }
  };

  const handleFormSuccess = () => {
    setShowForm(false);
    setEditingHardware(null);
    fetchHardwares();
    toast.success(editingHardware ? 'Hardware atualizado!' : 'Hardware adicionado!');
  };

  return (
    <div className="min-h-screen bg-slate-50">

      {/* ── Delete confirmation modal ── */}
      {confirmDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-2xl shadow-2xl p-6 max-w-sm w-full mx-4 animate-scale">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center flex-shrink-0">
                <AlertTriangle size={20} className="text-red-500" />
              </div>
              <div>
                <h3 className="font-bold text-slate-800">Confirmar exclusão</h3>
                <p className="text-sm text-slate-500">Esta ação não pode ser desfeita.</p>
              </div>
            </div>
            <div className="flex gap-3 mt-6">
              <button
                onClick={() => setConfirmDelete(null)}
                className="flex-1 px-4 py-2 rounded-xl border border-slate-300 text-slate-600 text-sm font-medium hover:bg-slate-50 transition"
              >
                Cancelar
              </button>
              <button
                onClick={() => handleDelete(confirmDelete)}
                className="flex-1 px-4 py-2 rounded-xl bg-red-500 text-white text-sm font-semibold hover:bg-red-600 transition"
              >
                Deletar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Nav */}
      <nav className="bg-white shadow-sm border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
          <h1 className="text-xl font-bold text-slate-800 flex items-center gap-2">
            <Settings size={22} className="text-cyan-500" />
            Painel Administrativo
          </h1>
          <div className="flex items-center gap-4">
            <span className="text-slate-500 text-sm hidden sm:block">Olá, {user?.nome || user?.email}</span>
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 bg-red-500 text-white px-4 py-2 rounded-lg hover:bg-red-600 text-sm font-medium transition-colors"
            >
              <LogOut size={16} /> Sair
            </button>
          </div>
        </div>
        {/* Section tabs */}
        <div className="max-w-7xl mx-auto px-6 flex gap-1 border-t border-slate-100">
          <button
            onClick={() => { setActiveSection('hardware'); setShowForm(false); }}
            className={`px-5 py-3 text-sm font-medium border-b-2 transition-colors flex items-center gap-2 ${
              activeSection === 'hardware' ? 'border-cyan-500 text-cyan-600' : 'border-transparent text-slate-500 hover:text-slate-700'
            }`}
          >
            <Settings size={15} /> Hardware
          </button>
          <button
            onClick={() => { setActiveSection('benchmarks'); setShowForm(false); }}
            className={`px-5 py-3 text-sm font-medium border-b-2 transition-colors flex items-center gap-2 ${
              activeSection === 'benchmarks' ? 'border-cyan-500 text-cyan-600' : 'border-transparent text-slate-500 hover:text-slate-700'
            }`}
          >
            <BarChart2 size={15} /> Benchmarks
          </button>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-6 py-8">

        {/* ── Section: Hardware ── */}
        {activeSection === 'hardware' && (
          <>
            {showForm ? (
              <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
                <h2 className="text-xl font-bold text-slate-800 mb-6">
                  {editingHardware ? 'Editar Hardware' : 'Adicionar Novo Hardware'}
                </h2>
                <HardwareForm
                  hardware={editingHardware}
                  onSuccess={handleFormSuccess}
                  onCancel={() => { setShowForm(false); setEditingHardware(null); }}
                />
              </div>
            ) : (
              <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
                <div className="flex justify-between items-center mb-5">
                  <h2 className="text-lg font-bold text-slate-800">Gerenciar Hardwares</h2>
                  <button
                    onClick={() => setShowForm(true)}
                    className="bg-cyan-500 text-white px-4 py-2 rounded-lg hover:bg-cyan-400 flex items-center gap-2 text-sm font-semibold transition-colors"
                  >
                    <Plus size={16} /> Adicionar Hardware
                  </button>
                </div>

                {loading ? (
                  <p className="text-center py-8 text-slate-400 text-sm">Carregando...</p>
                ) : hardwares.length === 0 ? (
                  <p className="text-center py-8 text-slate-400 text-sm">Nenhum hardware cadastrado.</p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead className="bg-slate-50">
                        <tr>
                          <th className="px-4 py-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wide">Nome</th>
                          <th className="px-4 py-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wide">Fabricante</th>
                          <th className="px-4 py-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wide">Categoria</th>
                          <th className="px-4 py-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wide">Preço (USD)</th>
                          <th className="px-4 py-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wide">NPU</th>
                          <th className="px-4 py-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wide">RAM</th>
                          <th className="px-4 py-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wide">Ações</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {hardwares.map(hw => (
                          <tr key={hw.id} className="hover:bg-slate-50 transition-colors">
                            <td className="px-4 py-3 text-sm font-medium text-slate-800">{hw.nome}</td>
                            <td className="px-4 py-3 text-sm text-slate-500">{hw.fabricante}</td>
                            <td className="px-4 py-3 text-sm">
                              <span className="bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full text-xs font-medium">{hw.categoria}</span>
                            </td>
                            <td className="px-4 py-3 text-sm text-slate-600">
                              {hw.preco_min_usd && hw.preco_max_usd
                                ? `$${hw.preco_min_usd} – $${hw.preco_max_usd}`
                                : hw.preco_min_usd ? `$${hw.preco_min_usd}+` : '—'}
                            </td>
                            <td className="px-4 py-3 text-sm text-slate-600">
                              {hw.npu_tops ? <span className="text-violet-600 font-semibold">{hw.npu_tops} TOPS</span> : '—'}
                            </td>
                            <td className="px-4 py-3 text-sm text-slate-600">
                              {hw.ram_gb ? `${hw.ram_gb} GB` : '—'}
                            </td>
                            <td className="px-4 py-3">
                              <div className="flex gap-2">
                                <button
                                  onClick={() => { setEditingHardware(hw); setShowForm(true); }}
                                  className="p-1.5 text-blue-500 hover:text-blue-700 hover:bg-blue-50 rounded transition-colors"
                                  title="Editar"
                                >
                                  <Edit size={15} />
                                </button>
                                <button
                                  onClick={() => setConfirmDelete(hw.id)}
                                  className="p-1.5 text-red-400 hover:text-red-600 hover:bg-red-50 rounded transition-colors"
                                  title="Deletar"
                                >
                                  <Trash2 size={15} />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}
          </>
        )}

        {/* ── Section: Benchmarks ── */}
        {activeSection === 'benchmarks' && (
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
            <h2 className="text-lg font-bold text-slate-800 mb-1">Gerenciar Benchmarks</h2>
            <p className="text-slate-400 text-sm mb-6">Adicione resultados de benchmark individualmente ou importe via CSV.</p>
            <BenchmarkForm />
          </div>
        )}
      </div>
    </div>
  );
}

export default AdminDashboard;
