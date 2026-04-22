const express = require('express');
const router = express.Router();
const db = require('../config/database');
const bcrypt = require('bcryptjs');

// Todos os hardwares do projeto de IA embarcada em hardware de borda
const hardwareItems = [
  // ── SBCs ──────────────────────────────────────────────────────────────────
  {
    nome: 'Raspberry Pi 5',
    fabricante: 'Raspberry Pi Foundation',
    categoria: 'SBC',
    cpu_arquitetura: 'ARM Cortex-A76',
    cpu_cores: 4,
    cpu_freq_ghz: 2.4,
    cpu_frequencia_mhz: null,
    gpu_arquitetura: null,
    gpu_cores: null,
    gpu_memoria_gb: null,
    npu_dedicada: false,
    npu_tops: null,
    acelerador_tipo: 'Externo via HAT+',
    precisao: null,
    interface_conexao: 'HAT+ / PCIe',
    ram_gb: 8,
    ram_tipo: 'LPDDR4X',
    ram_expansao_max_gb: 16,
    memoria_sram_kb: null,
    memoria_psram_mb: null,
    consumo_watts_idle: 5,
    consumo_watts_max: 12,
    preco_min_usd: 800,
    preco_max_usd: 1800,
    visao_computacional: true,
    processamento_audio: true,
    suporte_slm: true,
    tinyml: false,
    dominio_principal: 'Visão',
    melhor_aplicacao: 'Visão computacional com acelerador Hailo-8/8L via HAT+, pipelines de áudio via CPU, SLM experimental com AI HAT+',
    frameworks_ia: JSON.stringify(['TF Lite', 'ONNX', 'PyTorch']),
    observacoes: 'Sem acelerador IA nativo. Suporta aceleradores externos via HAT+: Hailo-8 (26 TOPS) e Hailo-8L (13 TOPS). Principal SBC de propósito geral do projeto.'
  },
  {
    nome: 'Jetson Orin Nano (8GB)',
    fabricante: 'NVIDIA',
    categoria: 'SBC',
    cpu_arquitetura: 'ARM Cortex-A78AE',
    cpu_cores: 6,
    cpu_freq_ghz: 1.5,
    cpu_frequencia_mhz: null,
    gpu_arquitetura: 'Ampere',
    gpu_cores: 1024,
    gpu_memoria_gb: null,
    npu_dedicada: true,
    npu_tops: 67,
    acelerador_tipo: 'GPU Ampere + DLA',
    precisao: 'FP16 / INT8',
    interface_conexao: 'PCIe / USB / MIPI',
    ram_gb: 8,
    ram_tipo: 'LPDDR5',
    ram_expansao_max_gb: null,
    memoria_sram_kb: null,
    memoria_psram_mb: null,
    consumo_watts_idle: 7,
    consumo_watts_max: 15,
    preco_min_usd: 3300,
    preco_max_usd: 4000,
    visao_computacional: true,
    processamento_audio: true,
    suporte_slm: true,
    tinyml: false,
    dominio_principal: 'Visão',
    melhor_aplicacao: 'Principal plataforma do projeto. Visão computacional avançada, SLM com 8GB RAM, redes neurais profundas de áudio com TensorRT',
    frameworks_ia: JSON.stringify(['TensorFlow', 'PyTorch', 'ONNX', 'TensorRT']),
    observacoes: 'GPU Ampere com até 67 TOPS. Principal candidato para visão computacional e SLM. Monitoramento via tegrastats/jtop. Suporte a TensorRT para otimização de modelos.'
  },
  {
    nome: 'Jetson Nano (4GB B01)',
    fabricante: 'NVIDIA',
    categoria: 'SBC',
    cpu_arquitetura: 'ARM Cortex-A57',
    cpu_cores: 4,
    cpu_freq_ghz: 1.43,
    cpu_frequencia_mhz: null,
    gpu_arquitetura: 'Maxwell',
    gpu_cores: 128,
    gpu_memoria_gb: null,
    npu_dedicada: true,
    npu_tops: 0.47,
    acelerador_tipo: 'GPU Maxwell',
    precisao: 'FP16 / INT8',
    interface_conexao: 'PCIe / USB / MIPI',
    ram_gb: 4,
    ram_tipo: 'LPDDR4',
    ram_expansao_max_gb: null,
    memoria_sram_kb: null,
    memoria_psram_mb: null,
    consumo_watts_idle: 5,
    consumo_watts_max: 10,
    preco_min_usd: 1600,
    preco_max_usd: 2200,
    visao_computacional: true,
    processamento_audio: false,
    suporte_slm: false,
    tinyml: false,
    dominio_principal: 'Visão',
    melhor_aplicacao: 'Visão computacional de prototipagem e comparação direta com Jetson Orin Nano',
    frameworks_ia: JSON.stringify(['TensorFlow', 'PyTorch', 'ONNX']),
    observacoes: 'GPU Maxwell com <1 TOPS. Plataforma legada de prototipagem. Maxwell aquece mais — verificar throttling térmico sob carga contínua.'
  },
  {
    nome: 'Orange Pi 5 Plus',
    fabricante: 'Orange Pi',
    categoria: 'SBC',
    cpu_arquitetura: 'ARM Cortex-A76/A55 (Rockchip RK3588)',
    cpu_cores: 8,
    cpu_freq_ghz: 2.4,
    cpu_frequencia_mhz: null,
    gpu_arquitetura: 'Mali-G610',
    gpu_cores: null,
    gpu_memoria_gb: null,
    npu_dedicada: true,
    npu_tops: 6,
    acelerador_tipo: 'NPU Rockchip',
    precisao: 'INT8 / INT16 / FP16',
    interface_conexao: 'PCIe / USB / MIPI',
    ram_gb: 16,
    ram_tipo: 'LPDDR4X',
    ram_expansao_max_gb: 32,
    memoria_sram_kb: null,
    memoria_psram_mb: null,
    consumo_watts_idle: 5,
    consumo_watts_max: 15,
    preco_min_usd: 1300,
    preco_max_usd: 2000,
    visao_computacional: true,
    processamento_audio: false,
    suporte_slm: true,
    tinyml: false,
    dominio_principal: 'Visão',
    melhor_aplicacao: 'Visão computacional via NPU Rockchip (RKNN Toolkit), SLM com até 32GB RAM — maior memória entre as SBCs do projeto',
    frameworks_ia: JSON.stringify(['TF Lite', 'ONNX', 'PyTorch']),
    observacoes: 'NPU integrada de 6 TOPS via Rockchip RKNN Toolkit. Maior capacidade de RAM entre as SBCs (até 32GB). Aceleração NPU requer biblioteca RKNN específica.'
  },
  {
    nome: 'Google Coral Dev Board',
    fabricante: 'Google',
    categoria: 'SBC',
    cpu_arquitetura: 'ARM Cortex-A53',
    cpu_cores: 4,
    cpu_freq_ghz: 1.5,
    cpu_frequencia_mhz: null,
    gpu_arquitetura: null,
    gpu_cores: null,
    gpu_memoria_gb: null,
    npu_dedicada: true,
    npu_tops: 4,
    acelerador_tipo: 'Edge TPU',
    precisao: 'INT8',
    interface_conexao: 'USB / PCIe / MIPI',
    ram_gb: 1,
    ram_tipo: 'LPDDR4',
    ram_expansao_max_gb: null,
    memoria_sram_kb: null,
    memoria_psram_mb: null,
    consumo_watts_idle: 2,
    consumo_watts_max: 4,
    preco_min_usd: 1200,
    preco_max_usd: 2100,
    visao_computacional: true,
    processamento_audio: false,
    suporte_slm: false,
    tinyml: false,
    dominio_principal: 'Visão',
    melhor_aplicacao: 'Visão computacional com modelos leves e quantizados INT8, aplicações de muito baixo consumo energético',
    frameworks_ia: JSON.stringify(['TF Lite']),
    observacoes: 'Edge TPU de 4 TOPS. Suporta apenas modelos TFLite quantizados INT8. Limitado por 1GB de RAM — testar limite de tamanho de modelo viável. Monitoramento via PyCoral API.'
  },

  // ── Plataforma de Referência (MiniPC) ────────────────────────────────────
  {
    nome: 'CEIA Core MiniPC',
    fabricante: 'CEIA',
    categoria: 'Mini PC',
    cpu_arquitetura: 'Intel Core i5-8500T',
    cpu_cores: 6,
    cpu_freq_ghz: 2.1,
    cpu_frequencia_mhz: null,
    gpu_arquitetura: 'NVIDIA RTX 3050',
    gpu_cores: 2048,
    gpu_memoria_gb: 6,
    npu_dedicada: false,
    npu_tops: null,
    acelerador_tipo: 'GPU NVIDIA RTX 3050',
    precisao: 'FP32 / FP16 / INT8',
    interface_conexao: 'PCIe / USB / HDMI',
    ram_gb: 16,
    ram_tipo: 'DDR4',
    ram_expansao_max_gb: 64,
    memoria_sram_kb: null,
    memoria_psram_mb: null,
    consumo_watts_idle: 100,
    consumo_watts_max: 250,
    preco_min_usd: null,
    preco_max_usd: null,
    visao_computacional: true,
    processamento_audio: true,
    suporte_slm: true,
    tinyml: false,
    dominio_principal: 'Geral',
    melhor_aplicacao: 'Plataforma de referência (baseline) para todos os domínios: visão computacional, áudio e SLM. Não é plataforma de produção.',
    frameworks_ia: JSON.stringify(['TensorFlow', 'PyTorch', 'ONNX', 'OpenVINO']),
    observacoes: 'NÃO é plataforma de produção. Serve como baseline de alto desempenho para comparação com todas as SBCs. RTX 3050 6GB GDDR6 + i5-8500T 6 núcleos. Monitoramento via nvidia-smi / pynvml.'
  },

  // ── Microcontrolador ─────────────────────────────────────────────────────
  {
    nome: 'ESP32-S3',
    fabricante: 'Espressif',
    categoria: 'MCU',
    cpu_arquitetura: 'Xtensa LX7',
    cpu_cores: 2,
    cpu_freq_ghz: null,
    cpu_frequencia_mhz: 240,
    gpu_arquitetura: null,
    gpu_cores: null,
    gpu_memoria_gb: null,
    npu_dedicada: false,
    npu_tops: null,
    acelerador_tipo: null,
    precisao: 'INT8',
    interface_conexao: 'USB / WiFi / Bluetooth',
    ram_gb: null,
    ram_tipo: 'SRAM + PSRAM',
    ram_expansao_max_gb: null,
    memoria_sram_kb: 512,
    memoria_psram_mb: 8,
    consumo_watts_idle: 0.01,
    consumo_watts_max: 0.5,
    preco_min_usd: null,
    preco_max_usd: null,
    visao_computacional: false,
    processamento_audio: true,
    suporte_slm: false,
    tinyml: true,
    dominio_principal: 'Áudio',
    melhor_aplicacao: 'Wake word detection, TinyML de baixíssimo consumo, classificação de áudio simples via TF Lite Micro',
    frameworks_ia: JSON.stringify(['TF Lite Micro', 'Edge Impulse']),
    observacoes: 'Microcontrolador sem sistema operacional padrão. Consumo em milliwatts. Adequado apenas para modelos TinyML compactos. Monitoramento via Arduino Serial Monitor ou ESP-IDF.'
  },

  // ── Aceleradores Externos ─────────────────────────────────────────────────
  {
    nome: 'Hailo-8',
    fabricante: 'Hailo',
    categoria: 'Acelerador',
    cpu_arquitetura: null,
    cpu_cores: null,
    cpu_freq_ghz: null,
    cpu_frequencia_mhz: null,
    gpu_arquitetura: null,
    gpu_cores: null,
    gpu_memoria_gb: null,
    npu_dedicada: true,
    npu_tops: 26,
    acelerador_tipo: 'NPU Hailo',
    precisao: 'INT8',
    interface_conexao: 'PCIe via HAT+ (RPi 5)',
    ram_gb: null,
    ram_tipo: null,
    ram_expansao_max_gb: null,
    memoria_sram_kb: null,
    memoria_psram_mb: null,
    consumo_watts_idle: null,
    consumo_watts_max: null,
    preco_min_usd: 1300,
    preco_max_usd: 1500,
    visao_computacional: true,
    processamento_audio: false,
    suporte_slm: false,
    tinyml: false,
    dominio_principal: 'Visão',
    melhor_aplicacao: 'Aceleração de visão computacional avançada no Raspberry Pi 5 via HAT+ PCIe',
    frameworks_ia: JSON.stringify(['ONNX', 'TF Lite']),
    observacoes: 'Acelerador externo de 26 TOPS para uso com RPi 5 via HAT+/PCIe. Indicado para visão computacional avançada. Requer Hailo SDK.'
  },
  {
    nome: 'Hailo-8L',
    fabricante: 'Hailo',
    categoria: 'Acelerador',
    cpu_arquitetura: null,
    cpu_cores: null,
    cpu_freq_ghz: null,
    cpu_frequencia_mhz: null,
    gpu_arquitetura: null,
    gpu_cores: null,
    gpu_memoria_gb: null,
    npu_dedicada: true,
    npu_tops: 13,
    acelerador_tipo: 'NPU Hailo',
    precisao: 'INT8',
    interface_conexao: 'PCIe via HAT+ (RPi 5)',
    ram_gb: null,
    ram_tipo: null,
    ram_expansao_max_gb: null,
    memoria_sram_kb: null,
    memoria_psram_mb: null,
    consumo_watts_idle: null,
    consumo_watts_max: null,
    preco_min_usd: 700,
    preco_max_usd: 900,
    visao_computacional: true,
    processamento_audio: false,
    suporte_slm: false,
    tinyml: false,
    dominio_principal: 'Visão',
    melhor_aplicacao: 'Aceleração de visão computacional no RPi 5 com restrição de potência e menor custo que o Hailo-8',
    frameworks_ia: JSON.stringify(['ONNX', 'TF Lite']),
    observacoes: 'Versão compacta do Hailo-8 com 13 TOPS e menor consumo energético. Ideal para edge com restrição de potência. Requer Hailo SDK via HAT+ PCIe.'
  },
  {
    nome: 'Coral USB Accelerator',
    fabricante: 'Google',
    categoria: 'Acelerador',
    cpu_arquitetura: null,
    cpu_cores: null,
    cpu_freq_ghz: null,
    cpu_frequencia_mhz: null,
    gpu_arquitetura: null,
    gpu_cores: null,
    gpu_memoria_gb: null,
    npu_dedicada: true,
    npu_tops: 4,
    acelerador_tipo: 'Edge TPU',
    precisao: 'INT8',
    interface_conexao: 'USB 3.0',
    ram_gb: null,
    ram_tipo: null,
    ram_expansao_max_gb: null,
    memoria_sram_kb: null,
    memoria_psram_mb: null,
    consumo_watts_idle: null,
    consumo_watts_max: null,
    preco_min_usd: 800,
    preco_max_usd: 1400,
    visao_computacional: true,
    processamento_audio: false,
    suporte_slm: false,
    tinyml: false,
    dominio_principal: 'Visão',
    melhor_aplicacao: 'Aceleração de inferência em qualquer SBC via USB 3.0, prototipagem de aplicações leves',
    frameworks_ia: JSON.stringify(['TF Lite']),
    observacoes: 'Acelerador externo Edge TPU 4 TOPS via USB 3.0. Compatível com qualquer SBC. Suporta apenas modelos TFLite quantizados INT8.'
  },
  {
    nome: 'Coral M.2 Accelerator',
    fabricante: 'Google',
    categoria: 'Acelerador',
    cpu_arquitetura: null,
    cpu_cores: null,
    cpu_freq_ghz: null,
    cpu_frequencia_mhz: null,
    gpu_arquitetura: null,
    gpu_cores: null,
    gpu_memoria_gb: null,
    npu_dedicada: true,
    npu_tops: 4,
    acelerador_tipo: 'Edge TPU',
    precisao: 'INT8',
    interface_conexao: 'PCIe (M.2)',
    ram_gb: null,
    ram_tipo: null,
    ram_expansao_max_gb: null,
    memoria_sram_kb: null,
    memoria_psram_mb: null,
    consumo_watts_idle: null,
    consumo_watts_max: null,
    preco_min_usd: 300,
    preco_max_usd: 700,
    visao_computacional: true,
    processamento_audio: false,
    suporte_slm: false,
    tinyml: false,
    dominio_principal: 'Visão',
    melhor_aplicacao: 'Edge dedicado com maior largura de banda que o Coral USB via interface PCIe M.2',
    frameworks_ia: JSON.stringify(['TF Lite']),
    observacoes: 'Acelerador Edge TPU 4 TOPS via M.2 PCIe. Maior largura de banda que o Coral USB. Suporta apenas modelos TFLite quantizados INT8.'
  }
];

router.post('/initialize', async (req, res) => {
  try {
    console.log('🔧 Iniciando setup do banco...');

    // Criar tabela users
    await db.query(`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        email VARCHAR(255) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL,
        name VARCHAR(255),
        is_admin BOOLEAN DEFAULT false,
        created_at TIMESTAMP DEFAULT NOW()
      );
    `);

    // Criar tabela hardware
    await db.query(`
      CREATE TABLE IF NOT EXISTS hardware (
        id SERIAL PRIMARY KEY,
        nome VARCHAR(255) NOT NULL,
        fabricante VARCHAR(255),
        categoria VARCHAR(100),
        image_url VARCHAR(500),
        npu_dedicada BOOLEAN DEFAULT false,
        npu_tops DECIMAL(10,2),
        ram_gb DECIMAL(10,2),
        consumo_watts_max DECIMAL(10,2),
        preco_min_usd DECIMAL(10,2),
        preco_max_usd DECIMAL(10,2),
        visao_computacional BOOLEAN DEFAULT false,
        created_at TIMESTAMP DEFAULT NOW(),
        updated_at TIMESTAMP DEFAULT NOW()
      );
    `);

    // Garantir colunas novas em bancos já existentes
    const migrations = [
      'ALTER TABLE hardware ADD COLUMN IF NOT EXISTS preco_min_usd DECIMAL(10,2)',
      'ALTER TABLE hardware ADD COLUMN IF NOT EXISTS preco_max_usd DECIMAL(10,2)',
      'ALTER TABLE hardware ADD COLUMN IF NOT EXISTS cpu_cores INTEGER',
      'ALTER TABLE hardware ADD COLUMN IF NOT EXISTS cpu_freq_ghz DECIMAL(5,2)',
      'ALTER TABLE hardware ADD COLUMN IF NOT EXISTS gpu_cores INTEGER',
      'ALTER TABLE hardware ADD COLUMN IF NOT EXISTS storage_gb DECIMAL(10,2)',
      'ALTER TABLE hardware ADD COLUMN IF NOT EXISTS storage_tipo VARCHAR(50)',
      'ALTER TABLE hardware ADD COLUMN IF NOT EXISTS ram_tipo VARCHAR(50)',
      'ALTER TABLE hardware ADD COLUMN IF NOT EXISTS pinos_gpio INTEGER',
      'ALTER TABLE hardware ADD COLUMN IF NOT EXISTS dimensoes VARCHAR(100)',
      'ALTER TABLE hardware ADD COLUMN IF NOT EXISTS temperatura_operacao VARCHAR(100)',
      'ALTER TABLE hardware ADD COLUMN IF NOT EXISTS peso_gramas INTEGER',
      'ALTER TABLE hardware ADD COLUMN IF NOT EXISTS voltagem VARCHAR(50)',
      'ALTER TABLE hardware ADD COLUMN IF NOT EXISTS consumo_watts_idle DECIMAL(10,2)',
      'ALTER TABLE hardware ADD COLUMN IF NOT EXISTS datasheet_url TEXT',
      'ALTER TABLE hardware ADD COLUMN IF NOT EXISTS link_documentacao TEXT',
      'ALTER TABLE hardware ADD COLUMN IF NOT EXISTS dominio_principal VARCHAR(100)',
      'ALTER TABLE hardware ADD COLUMN IF NOT EXISTS melhor_aplicacao TEXT',
      'ALTER TABLE hardware ADD COLUMN IF NOT EXISTS frameworks_ia JSONB',
      'ALTER TABLE hardware ADD COLUMN IF NOT EXISTS cpu_arquitetura VARCHAR(100)',
      'ALTER TABLE hardware ADD COLUMN IF NOT EXISTS cpu_frequencia_mhz DECIMAL(10,2)',
      'ALTER TABLE hardware ADD COLUMN IF NOT EXISTS gpu_arquitetura VARCHAR(100)',
      'ALTER TABLE hardware ADD COLUMN IF NOT EXISTS gpu_memoria_gb DECIMAL(10,2)',
      'ALTER TABLE hardware ADD COLUMN IF NOT EXISTS acelerador_tipo VARCHAR(100)',
      'ALTER TABLE hardware ADD COLUMN IF NOT EXISTS ram_expansao_max_gb DECIMAL(10,2)',
      'ALTER TABLE hardware ADD COLUMN IF NOT EXISTS memoria_sram_kb DECIMAL(10,2)',
      'ALTER TABLE hardware ADD COLUMN IF NOT EXISTS memoria_psram_mb DECIMAL(10,2)',
      'ALTER TABLE hardware ADD COLUMN IF NOT EXISTS storage_expansao_max_gb DECIMAL(10,2)',
      'ALTER TABLE hardware ADD COLUMN IF NOT EXISTS conectividade JSONB',
      'ALTER TABLE hardware ADD COLUMN IF NOT EXISTS interface_conexao VARCHAR(100)',
      'ALTER TABLE hardware ADD COLUMN IF NOT EXISTS precisao VARCHAR(100)',
      'ALTER TABLE hardware ADD COLUMN IF NOT EXISTS compatibilidade TEXT',
      'ALTER TABLE hardware ADD COLUMN IF NOT EXISTS observacoes TEXT',
      'ALTER TABLE hardware ADD COLUMN IF NOT EXISTS processamento_audio BOOLEAN DEFAULT false',
      'ALTER TABLE hardware ADD COLUMN IF NOT EXISTS suporte_slm BOOLEAN DEFAULT false',
      'ALTER TABLE hardware ADD COLUMN IF NOT EXISTS tinyml BOOLEAN DEFAULT false',
      // Tabela de benchmarks
      `CREATE TABLE IF NOT EXISTS benchmarks (
        id SERIAL PRIMARY KEY,
        hardware_id INTEGER REFERENCES hardware(id) ON DELETE CASCADE,
        modelo_ia VARCHAR(100) NOT NULL,
        tarefa VARCHAR(50),
        metrica VARCHAR(50) NOT NULL,
        valor DECIMAL(12,4) NOT NULL,
        precisao VARCHAR(20),
        resolucao VARCHAR(50),
        notas TEXT,
        criado_em TIMESTAMP DEFAULT NOW()
      )`,
    ];

    for (const sql of migrations) {
      await db.query(sql).catch(() => {}); // ignora se coluna já existe
    }

    // Verificar se admin existe
    const adminEmail = process.env.ADMIN_DEFAULT_EMAIL || 'admin@hardware.com';
    const adminCheck = await db.query("SELECT id FROM users WHERE email = $1", [adminEmail]);

    if (adminCheck.rows.length === 0) {
      const passwordHash = await bcrypt.hash(process.env.ADMIN_DEFAULT_PASSWORD || 'admin123', 12);
      await db.query(
        "INSERT INTO users (email, password, name, is_admin) VALUES ($1, $2, $3, $4)",
        [adminEmail, passwordHash, 'Administrador', true]
      );
    }

    // Seed / upsert de hardwares: insere novos, atualiza existentes com dados completos
    let inseridos = 0;
    let atualizados = 0;

    for (const hw of hardwareItems) {
      const existing = await db.query('SELECT id FROM hardware WHERE nome = $1', [hw.nome]);

      const params = [
        hw.nome, hw.fabricante, hw.categoria,
        hw.cpu_arquitetura, hw.cpu_cores, hw.cpu_freq_ghz, hw.cpu_frequencia_mhz,
        hw.gpu_arquitetura, hw.gpu_cores, hw.gpu_memoria_gb,
        hw.npu_dedicada, hw.npu_tops, hw.acelerador_tipo, hw.precisao, hw.interface_conexao,
        hw.ram_gb, hw.ram_tipo, hw.ram_expansao_max_gb,
        hw.memoria_sram_kb, hw.memoria_psram_mb,
        hw.consumo_watts_idle, hw.consumo_watts_max,
        hw.preco_min_usd, hw.preco_max_usd,
        hw.visao_computacional, hw.processamento_audio, hw.suporte_slm, hw.tinyml,
        hw.dominio_principal, hw.melhor_aplicacao, hw.frameworks_ia, hw.observacoes
      ];

      if (existing.rows.length === 0) {
        await db.query(`
          INSERT INTO hardware (
            nome, fabricante, categoria,
            cpu_arquitetura, cpu_cores, cpu_freq_ghz, cpu_frequencia_mhz,
            gpu_arquitetura, gpu_cores, gpu_memoria_gb,
            npu_dedicada, npu_tops, acelerador_tipo, precisao, interface_conexao,
            ram_gb, ram_tipo, ram_expansao_max_gb,
            memoria_sram_kb, memoria_psram_mb,
            consumo_watts_idle, consumo_watts_max,
            preco_min_usd, preco_max_usd,
            visao_computacional, processamento_audio, suporte_slm, tinyml,
            dominio_principal, melhor_aplicacao, frameworks_ia, observacoes
          ) VALUES (
            $1, $2, $3,
            $4, $5, $6, $7,
            $8, $9, $10,
            $11, $12, $13, $14, $15,
            $16, $17, $18,
            $19, $20,
            $21, $22,
            $23, $24,
            $25, $26, $27, $28,
            $29, $30, $31, $32
          )
        `, params);
        inseridos++;
      } else {
        // Atualiza dados técnicos; preserva image_url que o usuário pode ter configurado
        await db.query(`
          UPDATE hardware SET
            fabricante = $2, categoria = $3,
            cpu_arquitetura = $4, cpu_cores = $5, cpu_freq_ghz = $6, cpu_frequencia_mhz = $7,
            gpu_arquitetura = $8, gpu_cores = $9, gpu_memoria_gb = $10,
            npu_dedicada = $11, npu_tops = $12, acelerador_tipo = $13, precisao = $14, interface_conexao = $15,
            ram_gb = $16, ram_tipo = $17, ram_expansao_max_gb = $18,
            memoria_sram_kb = $19, memoria_psram_mb = $20,
            consumo_watts_idle = $21, consumo_watts_max = $22,
            preco_min_usd = $23, preco_max_usd = $24,
            visao_computacional = $25, processamento_audio = $26, suporte_slm = $27, tinyml = $28,
            dominio_principal = $29, melhor_aplicacao = $30, frameworks_ia = $31, observacoes = $32,
            updated_at = NOW()
          WHERE nome = $1
        `, params);
        atualizados++;
      }
    }

    console.log(`✅ Hardware: ${inseridos} inseridos, ${atualizados} atualizados`);

    res.json({
      success: true,
      message: `Banco configurado! ${inseridos} hardwares inseridos, ${atualizados} atualizados.`
    });

  } catch (error) {
    console.error('Erro no setup:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});


module.exports = router;
