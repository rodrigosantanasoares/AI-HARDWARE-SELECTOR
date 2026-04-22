import React, { useState } from 'react';
import { hardwareService } from '../../services/hardware.service';
import { Upload, X, Check, AlertCircle, Cpu, Zap, Database, Wifi, Settings } from 'lucide-react';

function HardwareForm({ hardware = null, onSuccess, onCancel }) {
  const isEditing = hardware !== null;

  const [formData, setFormData] = useState({
    // Básicos
    nome: hardware?.nome || '',
    fabricante: hardware?.fabricante || '',
    categoria: hardware?.categoria || 'SBC',
    
    // Domínio e Aplicação
    dominio_principal: hardware?.dominio_principal || 'Visão',
    melhor_aplicacao: hardware?.melhor_aplicacao || '',
    frameworks_ia: hardware?.frameworks_ia || [],
    
    // Processamento
    cpu_arquitetura: hardware?.cpu_arquitetura || '',
    cpu_cores: hardware?.cpu_cores || '',
    cpu_freq_ghz: hardware?.cpu_freq_ghz || '',
    cpu_frequencia_mhz: hardware?.cpu_frequencia_mhz || '',
    
    // GPU/NPU/Aceleradores
    gpu_cores: hardware?.gpu_cores || '',
    gpu_arquitetura: hardware?.gpu_arquitetura || '',
    gpu_memoria_gb: hardware?.gpu_memoria_gb || '',
    npu_dedicada: hardware?.npu_dedicada || false,
    npu_tops: hardware?.npu_tops || '',
    acelerador_tipo: hardware?.acelerador_tipo || '',
    
    // Memória
    ram_gb: hardware?.ram_gb || '',
    ram_tipo: hardware?.ram_tipo || '',
    ram_expansao_max_gb: hardware?.ram_expansao_max_gb || '',
    memoria_sram_kb: hardware?.memoria_sram_kb || '',
    memoria_psram_mb: hardware?.memoria_psram_mb || '',
    
    // Armazenamento
    storage_gb: hardware?.storage_gb || '',
    storage_tipo: hardware?.storage_tipo || '',
    storage_expansao_max_gb: hardware?.storage_expansao_max_gb || '',
    
    // Conectividade
    conectividade: hardware?.conectividade || [],
    interface_conexao: hardware?.interface_conexao || '',
    
    // Energia
    consumo_watts_idle: hardware?.consumo_watts_idle || '',
    consumo_watts_max: hardware?.consumo_watts_max || '',
    voltagem: hardware?.voltagem || '',
    
    // Casos de uso
    visao_computacional: hardware?.visao_computacional || false,
    processamento_audio: hardware?.processamento_audio || false,
    suporte_slm: hardware?.suporte_slm || false,
    tinyml: hardware?.tinyml || false,
    
    // Comercial
    preco_min_usd: hardware?.preco_min_usd || '',
    preco_max_usd: hardware?.preco_max_usd || '',
    
    // Aceleradores Externos
    precisao: hardware?.precisao || '',
    compatibilidade: hardware?.compatibilidade || '',
    
    // Físico
    temperatura_operacao: hardware?.temperatura_operacao || '',
    pinos_gpio: hardware?.pinos_gpio || '',
    
    // Extras
    observacoes: hardware?.observacoes || '',
    link_documentacao: hardware?.link_documentacao || '',
    datasheet_url: hardware?.datasheet_url || ''
  });

  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(
    hardware?.image_url ? hardwareService.getImageUrl(hardware.image_url) : null
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  // Frameworks disponíveis
  const frameworksDisponiveis = [
    'TensorFlow Lite',
    'TensorFlow Lite Micro',
    'ONNX Runtime',
    'PyTorch',
    'OpenVINO',
    'TensorRT',
    'ncnn',
    'MNN',
    'TVM',
    'Edge Impulse'
  ];

  // Conectividades disponíveis
  const conectividadesDisponiveis = [
    'WiFi 2.4GHz',
    'WiFi 5GHz',
    'WiFi 6',
    'Bluetooth 4.2',
    'Bluetooth 5.0',
    'Ethernet Gigabit',
    'Ethernet 2.5G',
    '4G/LTE',
    '5G',
    'LoRa',
    'Zigbee'
  ];
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleFrameworkToggle = (framework) => {
    setFormData(prev => ({
      ...prev,
      frameworks_ia: prev.frameworks_ia.includes(framework)
        ? prev.frameworks_ia.filter(f => f !== framework)
        : [...prev.frameworks_ia, framework]
    }));
  };

  const handleConectividadeToggle = (conectividade) => {
    setFormData(prev => ({
      ...prev,
      conectividade: prev.conectividade.includes(conectividade)
        ? prev.conectividade.filter(c => c !== conectividade)
        : [...prev.conectividade, conectividade]
    }));
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        alert('Imagem muito grande! Máximo 5MB');
        return;
      }
      
      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const removeImage = () => {
    setImageFile(null);
    setImagePreview(hardware?.image_url ? hardwareService.getImageUrl(hardware.image_url) : null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess(false);

    try {
      const cleanData = {};
      Object.keys(formData).forEach(key => {
        const value = formData[key];
        cleanData[key] = value === '' ? null : value;
      });

      if (isEditing) {
        await hardwareService.update(hardware.id, cleanData, imageFile);
      } else {
        await hardwareService.create(cleanData, imageFile);
      }

      setSuccess(true);
      setTimeout(() => {
        if (onSuccess) onSuccess();
      }, 1500);
    } catch (err) {
      console.error('Erro ao salvar:', err);
      setError(err.response?.data?.error || 'Erro ao salvar hardware');
    } finally {
      setLoading(false);
    }
  };
  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-start gap-3">
          <AlertCircle className="text-red-600 flex-shrink-0" size={20} />
          <p className="text-red-800 text-sm">{error}</p>
        </div>
      )}

      {success && (
        <div className="bg-green-50 border border-green-200 rounded-lg p-4 flex items-start gap-3">
          <Check className="text-green-600 flex-shrink-0" size={20} />
          <p className="text-green-800 text-sm">Hardware salvo com sucesso!</p>
        </div>
      )}

      {/* Upload de Imagem */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
        <h3 className="font-semibold text-slate-800 mb-4 flex items-center gap-2">
          <Upload size={20} className="text-cyan-500" />
          Foto do Hardware
        </h3>
        
        {imagePreview ? (
          <div className="relative inline-block">
            <img
              src={imagePreview}
              alt="Preview"
              className="w-48 h-48 object-cover rounded-lg border-2 border-slate-200"
            />
            <button
              type="button"
              onClick={removeImage}
              className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600 shadow-lg"
            >
              <X size={16} />
            </button>
          </div>
        ) : (
          <label className="flex flex-col items-center justify-center w-48 h-48 border-2 border-dashed border-slate-300 rounded-lg cursor-pointer hover:border-cyan-500 hover:bg-cyan-50 transition">
            <Upload className="text-slate-400 mb-2" size={32} />
            <span className="text-sm text-slate-600">Clique para fazer upload</span>
            <span className="text-xs text-slate-500 mt-1">PNG, JPG até 5MB</span>
            <input
              type="file"
              accept="image/*"
              onChange={handleImageChange}
              className="hidden"
            />
          </label>
        )}
      </div>

      {/* Informações Básicas */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
        <h3 className="font-semibold text-slate-800 mb-4 flex items-center gap-2">
          <Settings size={20} className="text-cyan-500" />
          Informações Básicas
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Nome do Hardware *
            </label>
            <input
              type="text"
              name="nome"
              value={formData.nome}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-transparent"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Fabricante
            </label>
            <input
              type="text"
              name="fabricante"
              value={formData.fabricante}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-cyan-500"
              placeholder="Ex: NVIDIA, Raspberry Pi, Google"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Categoria *
            </label>
            <select
              name="categoria"
              value={formData.categoria}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-cyan-500"
              required
            >
              <option value="SBC">SBC (Single Board Computer)</option>
              <option value="Mini PC">Mini PC</option>
              <option value="Acelerador">Acelerador Externo</option>
              <option value="MCU">Microcontrolador (MCU)</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Domínio Principal *
            </label>
            <select
              name="dominio_principal"
              value={formData.dominio_principal}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-cyan-500"
              required
            >
              <option value="Visão">Visão Computacional</option>
              <option value="Áudio">Processamento de Áudio</option>
              <option value="SLM">Small Language Models</option>
              <option value="TinyML">TinyML</option>
              <option value="Geral">Uso Geral</option>
            </select>
          </div>

          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Melhor Aplicação
            </label>
            <input
              type="text"
              name="melhor_aplicacao"
              value={formData.melhor_aplicacao}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-cyan-500"
              placeholder="Ex: Detecção de objetos em tempo real, Reconhecimento de voz"
            />
          </div>
        </div>
      </div>

      {/* Frameworks de IA - MÚLTIPLA SELEÇÃO */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
        <h3 className="font-semibold text-slate-800 mb-4">Frameworks de IA Suportados</h3>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
          {frameworksDisponiveis.map(framework => (
            <label key={framework} className="flex items-center gap-2 cursor-pointer hover:bg-slate-50 p-2 rounded">
              <input
                type="checkbox"
                checked={formData.frameworks_ia.includes(framework)}
                onChange={() => handleFrameworkToggle(framework)}
                className="w-4 h-4 text-cyan-600 rounded focus:ring-cyan-500"
              />
              <span className="text-sm text-slate-700">{framework}</span>
            </label>
          ))}
        </div>
      </div>
      {/* Processamento - CPU */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
        <h3 className="font-semibold text-slate-800 mb-4 flex items-center gap-2">
          <Cpu size={20} className="text-cyan-500" />
          Processamento
        </h3>
        
        {/* CPU */}
        <div className="mb-6">
          <h4 className="text-sm font-semibold text-slate-700 mb-3 uppercase tracking-wide">CPU</h4>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Arquitetura</label>
              <input
                type="text"
                name="cpu_arquitetura"
                value={formData.cpu_arquitetura}
                onChange={handleChange}
                placeholder="Ex: ARM Cortex-A78, x86-64"
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-cyan-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Cores</label>
              <input
                type="number"
                name="cpu_cores"
                value={formData.cpu_cores}
                onChange={handleChange}
                placeholder="Ex: 4, 6, 8"
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-cyan-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Frequência (GHz)</label>
              <input
                type="number"
                step="0.1"
                name="cpu_freq_ghz"
                value={formData.cpu_freq_ghz}
                onChange={handleChange}
                placeholder="Ex: 2.4"
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-cyan-500"
              />
            </div>

            {formData.categoria === 'MCU' && (
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Frequência (MHz) - MCU</label>
                <input
                  type="number"
                  name="cpu_frequencia_mhz"
                  value={formData.cpu_frequencia_mhz}
                  onChange={handleChange}
                  placeholder="Ex: 240"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-cyan-500"
                />
              </div>
            )}
          </div>
        </div>

        {/* GPU */}
        {(formData.categoria === 'SBC' || formData.categoria === 'Mini PC') && (
          <div className="mb-6 pt-6 border-t border-slate-200">
            <h4 className="text-sm font-semibold text-slate-700 mb-3 uppercase tracking-wide">GPU</h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Arquitetura</label>
                <input
                  type="text"
                  name="gpu_arquitetura"
                  value={formData.gpu_arquitetura}
                  onChange={handleChange}
                  placeholder="Ex: Mali-G610, NVIDIA Ampere"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-cyan-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Cores GPU</label>
                <input
                  type="number"
                  name="gpu_cores"
                  value={formData.gpu_cores}
                  onChange={handleChange}
                  placeholder="Ex: 128, 1024"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-cyan-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Memória GPU (GB)</label>
                <input
                  type="number"
                  step="0.1"
                  name="gpu_memoria_gb"
                  value={formData.gpu_memoria_gb}
                  onChange={handleChange}
                  placeholder="Ex: 2, 4, 8"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-cyan-500"
                />
              </div>
            </div>
          </div>
        )}

        {/* NPU/Acelerador */}
        <div className="pt-6 border-t border-slate-200">
          <h4 className="text-sm font-semibold text-slate-700 mb-3 uppercase tracking-wide">NPU / Acelerador IA</h4>
          
          <div className="mb-4">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                name="npu_dedicada"
                checked={formData.npu_dedicada}
                onChange={handleChange}
                className="w-4 h-4 text-cyan-600 rounded focus:ring-cyan-500"
              />
              <span className="text-sm font-medium text-slate-700">Possui NPU/Acelerador Dedicado</span>
            </label>
          </div>

          {formData.npu_dedicada && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Tipo de Acelerador</label>
                <select
                  name="acelerador_tipo"
                  value={formData.acelerador_tipo}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-cyan-500"
                >
                  <option value="">Selecione</option>
                  <option value="NPU">NPU</option>
                  <option value="TPU">TPU</option>
                  <option value="GPU Dedicada">GPU Dedicada</option>
                  <option value="VPU">VPU</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Performance (TOPS)</label>
                <input
                  type="number"
                  step="0.1"
                  name="npu_tops"
                  value={formData.npu_tops}
                  onChange={handleChange}
                  placeholder="Ex: 4, 40, 100"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-cyan-500"
                />
              </div>
            </div>
          )}
        </div>
      </div>
      {/* Memória */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
        <h3 className="font-semibold text-slate-800 mb-4 flex items-center gap-2">
          <Database size={20} className="text-cyan-500" />
          Memória e Armazenamento
        </h3>
        
        {/* RAM - SBC/Mini PC */}
        {(formData.categoria === 'SBC' || formData.categoria === 'Mini PC') && (
          <div className="mb-6">
            <h4 className="text-sm font-semibold text-slate-700 mb-3 uppercase tracking-wide">RAM</h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">RAM Instalada (GB)</label>
                <input
                  type="number"
                  step="0.1"
                  name="ram_gb"
                  value={formData.ram_gb}
                  onChange={handleChange}
                  placeholder="Ex: 4, 8, 16"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-cyan-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Tipo de RAM</label>
                <input
                  type="text"
                  name="ram_tipo"
                  value={formData.ram_tipo}
                  onChange={handleChange}
                  placeholder="Ex: LPDDR4, DDR5"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-cyan-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Expansão Máxima (GB)</label>
                <input
                  type="number"
                  name="ram_expansao_max_gb"
                  value={formData.ram_expansao_max_gb}
                  onChange={handleChange}
                  placeholder="Ex: 32, 64"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-cyan-500"
                />
              </div>
            </div>
          </div>
        )}

        {/* SRAM/PSRAM - MCU */}
        {formData.categoria === 'MCU' && (
          <div className="mb-6">
            <h4 className="text-sm font-semibold text-slate-700 mb-3 uppercase tracking-wide">Memória MCU</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">SRAM (KB)</label>
                <input
                  type="number"
                  name="memoria_sram_kb"
                  value={formData.memoria_sram_kb}
                  onChange={handleChange}
                  placeholder="Ex: 512"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-cyan-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">PSRAM (MB) - Opcional</label>
                <input
                  type="number"
                  step="0.1"
                  name="memoria_psram_mb"
                  value={formData.memoria_psram_mb}
                  onChange={handleChange}
                  placeholder="Ex: 8"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-cyan-500"
                />
              </div>
            </div>
          </div>
        )}

        {/* Armazenamento */}
        {(formData.categoria === 'SBC' || formData.categoria === 'Mini PC') && (
          <div className="pt-6 border-t border-slate-200">
            <h4 className="text-sm font-semibold text-slate-700 mb-3 uppercase tracking-wide">Armazenamento</h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Capacidade (GB)</label>
                <input
                  type="number"
                  step="0.1"
                  name="storage_gb"
                  value={formData.storage_gb}
                  onChange={handleChange}
                  placeholder="Ex: 64, 256, 512"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-cyan-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Tipo</label>
                <input
                  type="text"
                  name="storage_tipo"
                  value={formData.storage_tipo}
                  onChange={handleChange}
                  placeholder="Ex: eMMC, NVMe, SSD"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-cyan-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Expansão Máxima (GB)</label>
                <input
                  type="number"
                  name="storage_expansao_max_gb"
                  value={formData.storage_expansao_max_gb}
                  onChange={handleChange}
                  placeholder="Ex: 2000"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-cyan-500"
                />
              </div>
            </div>
          </div>
        )}
      </div>
      {/* Conectividade - MÚLTIPLA SELEÇÃO */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
        <h3 className="font-semibold text-slate-800 mb-4 flex items-center gap-2">
          <Wifi size={20} className="text-cyan-500" />
          Conectividade
        </h3>
        
        <div className="mb-4">
          <label className="block text-sm font-medium text-slate-700 mb-1">Pinos GPIO</label>
          <input
            type="number"
            name="pinos_gpio"
            value={formData.pinos_gpio}
            onChange={handleChange}
            placeholder="Ex: 40"
            className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-cyan-500"
          />
        </div>

        <div className="pt-4 border-t border-slate-200">
          <h4 className="text-sm font-semibold text-slate-700 mb-3">Conectividades Disponíveis</h4>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {conectividadesDisponiveis.map(conectividade => (
              <label key={conectividade} className="flex items-center gap-2 cursor-pointer hover:bg-slate-50 p-2 rounded">
                <input
                  type="checkbox"
                  checked={formData.conectividade.includes(conectividade)}
                  onChange={() => handleConectividadeToggle(conectividade)}
                  className="w-4 h-4 text-cyan-600 rounded focus:ring-cyan-500"
                />
                <span className="text-sm text-slate-700">{conectividade}</span>
              </label>
            ))}
          </div>
        </div>
      </div>

      {/* Aceleradores Externos - Campos Específicos */}
      {formData.categoria === 'Acelerador' && (
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
          <h3 className="font-semibold text-slate-800 mb-4">Especificações de Acelerador Externo</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Interface de Conexão</label>
              <select
                name="interface_conexao"
                value={formData.interface_conexao}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-cyan-500"
              >
                <option value="">Selecione</option>
                <option value="USB 3.0">USB 3.0</option>
                <option value="USB-C">USB-C</option>
                <option value="M.2">M.2</option>
                <option value="PCIe">PCIe</option>
                <option value="HAT+">HAT+ (Raspberry Pi)</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Precisão Suportada</label>
              <input
                type="text"
                name="precisao"
                value={formData.precisao}
                onChange={handleChange}
                placeholder="Ex: INT8, FP16, FP32"
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-cyan-500"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-slate-700 mb-1">Compatibilidade</label>
              <textarea
                name="compatibilidade"
                value={formData.compatibilidade}
                onChange={handleChange}
                rows="2"
                placeholder="Ex: Compatível com Raspberry Pi 4/5, Jetson Nano, Orange Pi"
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-cyan-500"
              />
            </div>
          </div>
        </div>
      )}
      {/* Consumo Energético */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
        <h3 className="font-semibold text-slate-800 mb-4 flex items-center gap-2">
          <Zap size={20} className="text-cyan-500" />
          Consumo Energético
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Idle (W)</label>
            <input
              type="number"
              step="0.1"
              name="consumo_watts_idle"
              value={formData.consumo_watts_idle}
              onChange={handleChange}
              placeholder="Ex: 2.5"
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-cyan-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Máximo (W)</label>
            <input
              type="number"
              step="0.1"
              name="consumo_watts_max"
              value={formData.consumo_watts_max}
              onChange={handleChange}
              placeholder="Ex: 15"
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-cyan-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Tensão de Operação</label>
            <input
              type="text"
              name="voltagem"
              value={formData.voltagem}
              onChange={handleChange}
              placeholder="Ex: 5V DC, 12V"
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-cyan-500"
            />
          </div>
        </div>
      </div>

      {/* Casos de Uso */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
        <h3 className="font-semibold text-slate-800 mb-4">Casos de Uso Suportados</h3>
        <div className="flex flex-wrap gap-4">
          <label className="flex items-center gap-2 bg-purple-50 px-4 py-2 rounded-lg cursor-pointer hover:bg-purple-100 transition">
            <input
              type="checkbox"
              name="visao_computacional"
              checked={formData.visao_computacional}
              onChange={handleChange}
              className="w-4 h-4 text-purple-600 rounded focus:ring-purple-500"
            />
            <span className="text-sm font-medium text-purple-900">Visão Computacional</span>
          </label>

          <label className="flex items-center gap-2 bg-blue-50 px-4 py-2 rounded-lg cursor-pointer hover:bg-blue-100 transition">
            <input
              type="checkbox"
              name="processamento_audio"
              checked={formData.processamento_audio}
              onChange={handleChange}
              className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
            />
            <span className="text-sm font-medium text-blue-900">Processamento de Áudio</span>
          </label>

          <label className="flex items-center gap-2 bg-indigo-50 px-4 py-2 rounded-lg cursor-pointer hover:bg-indigo-100 transition">
            <input
              type="checkbox"
              name="suporte_slm"
              checked={formData.suporte_slm}
              onChange={handleChange}
              className="w-4 h-4 text-indigo-600 rounded focus:ring-indigo-500"
            />
            <span className="text-sm font-medium text-indigo-900">SLMs/LLMs</span>
          </label>

          <label className="flex items-center gap-2 bg-green-50 px-4 py-2 rounded-lg cursor-pointer hover:bg-green-100 transition">
            <input
              type="checkbox"
              name="tinyml"
              checked={formData.tinyml}
              onChange={handleChange}
              className="w-4 h-4 text-green-600 rounded focus:ring-green-500"
            />
            <span className="text-sm font-medium text-green-900">TinyML</span>
          </label>
        </div>
      </div>

     {/* Informações Comerciais */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
        <h3 className="font-semibold text-slate-800 mb-4">Preço Médio (Brasil)</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Preço Mínimo (R$)</label>
            <input
              type="number"
              step="0.01"
              name="preco_min_usd"
              value={formData.preco_min_usd}
              onChange={handleChange}
              placeholder="Ex: 400"
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-cyan-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Preço Máximo (R$)</label>
            <input
              type="number"
              step="0.01"
              name="preco_max_usd"
              value={formData.preco_max_usd}
              onChange={handleChange}
              placeholder="Ex: 600"
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-cyan-500"
            />
          </div>
        </div>
      </div>
      {/* Temperatura de Operação */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
        <h3 className="font-semibold text-slate-800 mb-4">Características Físicas</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Temperatura de Operação</label>
            <input
              type="text"
              name="temperatura_operacao"
              value={formData.temperatura_operacao}
              onChange={handleChange}
              placeholder="Ex: 0°C a 70°C"
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-cyan-500"
            />
          </div>
        </div>
      </div>

      {/* Documentação e Observações */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
        <h3 className="font-semibold text-slate-800 mb-4">Documentação e Observações</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Link Datasheet</label>
            <input
              type="url"
              name="datasheet_url"
              value={formData.datasheet_url}
              onChange={handleChange}
              placeholder="https://"
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-cyan-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Link Documentação</label>
            <input
              type="url"
              name="link_documentacao"
              value={formData.link_documentacao}
              onChange={handleChange}
              placeholder="https://"
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-cyan-500"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Observações</label>
          <textarea
            name="observacoes"
            value={formData.observacoes}
            onChange={handleChange}
            rows="4"
            placeholder="Observações adicionais, notas importantes, peculiaridades do hardware..."
            className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-cyan-500"
          />
        </div>
      </div>

      {/* Botões */}
      <div className="flex gap-4 pt-4 border-t border-slate-200">
        <button
          type="submit"
          disabled={loading}
          className="flex-1 bg-cyan-500 text-white py-3 rounded-lg font-semibold hover:bg-cyan-600 disabled:bg-slate-400 transition-all shadow-lg hover:shadow-xl disabled:cursor-not-allowed"
        >
          {loading ? 'Salvando...' : (isEditing ? 'Atualizar' : 'Adicionar')} Hardware
        </button>
        
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="px-8 py-3 border-2 border-slate-300 text-slate-700 rounded-lg font-semibold hover:bg-slate-50 transition"
          >
            Cancelar
          </button>
        )}
      </div>
    </form>
  );
}

export default HardwareForm;