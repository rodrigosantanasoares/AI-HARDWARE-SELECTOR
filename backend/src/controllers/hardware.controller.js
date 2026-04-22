const db = require('../config/database');
const fs = require('fs');
const path = require('path');

// Listar todos os hardwares
exports.getAll = async (req, res) => {
  try {
    const result = await db.query(`
      SELECT * FROM hardware 
      ORDER BY created_at DESC
    `);
    res.json(result.rows);
  } catch (error) {
    console.error('Erro ao buscar hardwares:', error);
    res.status(500).json({ error: error.message });
  }
};

// Buscar por ID
exports.getById = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await db.query('SELECT * FROM hardware WHERE id = $1', [id]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Hardware não encontrado' });
    }
    
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Erro ao buscar hardware:', error);
    res.status(500).json({ error: error.message });
  }
};

// Buscar com filtros
exports.search = async (req, res) => {
  try {
    const { 
      ram_min, 
      consumo_max, 
      npu_obrigatoria,
      visao_computacional,
      processamento_audio,
      suporte_slm,
      preco_max,
      fabricante,
      categoria,
      dominio_principal
    } = req.query;

    let query = 'SELECT * FROM hardware WHERE 1=1';
    const params = [];
    let paramIndex = 1;

    if (ram_min) {
      query += ` AND ram_gb >= $${paramIndex}`;
      params.push(ram_min);
      paramIndex++;
    }

    if (consumo_max) {
      query += ` AND consumo_watts_max <= $${paramIndex}`;
      params.push(consumo_max);
      paramIndex++;
    }

    if (npu_obrigatoria === 'true') {
      query += ` AND npu_dedicada = true`;
    }

    if (visao_computacional === 'true') {
      query += ` AND visao_computacional = true`;
    }

    if (processamento_audio === 'true') {
      query += ` AND processamento_audio = true`;
    }

    if (suporte_slm === 'true') {
      query += ` AND suporte_slm = true`;
    }

    if (preco_max) {
      query += ` AND (preco_max_usd IS NULL OR preco_max_usd <= $${paramIndex})`;
      params.push(preco_max);
      paramIndex++;
    }

    if (fabricante) {
      query += ` AND LOWER(fabricante) LIKE $${paramIndex}`;
      params.push(`%${fabricante.toLowerCase()}%`);
      paramIndex++;
    }

    if (categoria) {
      query += ` AND categoria = $${paramIndex}`;
      params.push(categoria);
      paramIndex++;
    }

    if (dominio_principal) {
      query += ` AND dominio_principal = $${paramIndex}`;
      params.push(dominio_principal);
      paramIndex++;
    }

    query += ' ORDER BY nome';

    const result = await db.query(query, params);
    res.json(result.rows);
  } catch (error) {
    console.error('Erro ao buscar hardwares:', error);
    res.status(500).json({ error: error.message });
  }
};

// Criar novo hardware
exports.create = async (req, res) => {
  try {
    const data = {
      nome: req.body.nome,
      fabricante: req.body.fabricante,
      categoria: req.body.categoria,
      image_url: req.file ? `/uploads/hardware/${req.file.filename}` : null,
      dominio_principal: req.body.dominio_principal || null,
      melhor_aplicacao: req.body.melhor_aplicacao || null,
      frameworks_ia: (req.body.frameworks_ia && req.body.frameworks_ia.length > 0) ? req.body.frameworks_ia : null,
      cpu_arquitetura: req.body.cpu_arquitetura || null,
      cpu_cores: req.body.cpu_cores || null,
      cpu_freq_ghz: req.body.cpu_freq_ghz || null,
      cpu_frequencia_mhz: req.body.cpu_frequencia_mhz || null,
      gpu_cores: req.body.gpu_cores || null,
      gpu_arquitetura: req.body.gpu_arquitetura || null,
      gpu_memoria_gb: req.body.gpu_memoria_gb || null,
      npu_dedicada: req.body.npu_dedicada || false,
      npu_tops: req.body.npu_tops || null,
      acelerador_tipo: req.body.acelerador_tipo || null,
      ram_gb: req.body.ram_gb || null,
      ram_tipo: req.body.ram_tipo || null,
      ram_expansao_max_gb: req.body.ram_expansao_max_gb || null,
      memoria_sram_kb: req.body.memoria_sram_kb || null,
      memoria_psram_mb: req.body.memoria_psram_mb || null,
      storage_gb: req.body.storage_gb || null,
      storage_tipo: req.body.storage_tipo || null,
      storage_expansao_max_gb: req.body.storage_expansao_max_gb || null,
      conectividade: (req.body.conectividade && req.body.conectividade.length > 0) ? req.body.conectividade : null,
      pinos_gpio: req.body.pinos_gpio || null,
      consumo_watts_idle: req.body.consumo_watts_idle || null,
      consumo_watts_max: req.body.consumo_watts_max || null,
      voltagem: req.body.voltagem || null,
      visao_computacional: req.body.visao_computacional || false,
      processamento_audio: req.body.processamento_audio || false,
      suporte_slm: req.body.suporte_slm || false,
      tinyml: req.body.tinyml || false,
      preco_min_usd: req.body.preco_min_usd || null,
      preco_max_usd: req.body.preco_max_usd || null,
      interface_conexao: req.body.interface_conexao || null,
      precisao: req.body.precisao || null,
      compatibilidade: req.body.compatibilidade || null,
      dimensoes: req.body.dimensoes || null,
      temperatura_operacao: req.body.temperatura_operacao || null,
      peso_gramas: req.body.peso_gramas || null,
      observacoes: req.body.observacoes || null,
      link_documentacao: req.body.link_documentacao || null,
      datasheet_url: req.body.datasheet_url || null
    };

    const columns = Object.keys(data).join(', ');
    const values = Object.values(data);
    const placeholders = values.map((_, i) => `$${i + 1}`).join(', ');

    const result = await db.query(
      `INSERT INTO hardware (${columns}) VALUES (${placeholders}) RETURNING *`,
      values
    );

    res.status(201).json({
      message: 'Hardware criado com sucesso',
      hardware: result.rows[0]
    });
  } catch (error) {
    console.error('Erro ao criar hardware:', error);
    res.status(500).json({ error: error.message });
  }
};

// Atualizar hardware
exports.update = async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;
    
    // Tratar arrays vazios
    if (updates.frameworks_ia === '' || updates.frameworks_ia === '[]' || (Array.isArray(updates.frameworks_ia) && updates.frameworks_ia.length === 0)) {
      updates.frameworks_ia = null;
    }
    if (updates.conectividade === '' || updates.conectividade === '[]' || (Array.isArray(updates.conectividade) && updates.conectividade.length === 0)) {
      updates.conectividade = null;
    }
    
    // Atualizar imagem se houver upload
    if (req.file) {
      const oldHw = await db.query('SELECT image_url FROM hardware WHERE id = $1', [id]);
      if (oldHw.rows[0]?.image_url) {
        const oldPath = path.join(__dirname, '../../', oldHw.rows[0].image_url);
        if (fs.existsSync(oldPath)) {
          fs.unlinkSync(oldPath);
        }
      }
      updates.image_url = `/uploads/hardware/${req.file.filename}`;
    }
    
    const fields = Object.keys(updates);
    const values = Object.values(updates);
    
    const setClause = fields.map((field, index) => 
      `${field} = $${index + 2}`
    ).join(', ');
    
    const query = `
      UPDATE hardware 
      SET ${setClause}, updated_at = NOW()
      WHERE id = $1
      RETURNING *
    `;
    
    const result = await db.query(query, [id, ...values]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Hardware não encontrado' });
    }
    
    res.json({
      message: 'Hardware atualizado com sucesso',
      hardware: result.rows[0]
    });
  } catch (error) {
    console.error('Erro ao atualizar hardware:', error);
    res.status(500).json({ error: error.message });
  }
};
// Deletar hardware
exports.delete = async (req, res) => {
  try {
    const { id } = req.params;
    
    const hw = await db.query('SELECT image_url FROM hardware WHERE id = $1', [id]);
    
    const result = await db.query('DELETE FROM hardware WHERE id = $1 RETURNING id', [id]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Hardware não encontrado' });
    }

    if (hw.rows[0]?.image_url) {
      const imagePath = path.join(__dirname, '../../', hw.rows[0].image_url);
      if (fs.existsSync(imagePath)) {
        fs.unlinkSync(imagePath);
      }
    }
    
    res.json({ message: 'Hardware deletado com sucesso' });
  } catch (error) {
    console.error('Erro ao deletar hardware:', error);
    res.status(500).json({ error: error.message });
  }
};

// Estatísticas
exports.getStats = async (req, res) => {
  try {
    const stats = await db.query(`
      SELECT 
        COUNT(*) as total_hardwares,
        COUNT(CASE WHEN npu_dedicada = true THEN 1 END) as com_npu,
        COUNT(CASE WHEN visao_computacional = true THEN 1 END) as visao_computacional,
        COUNT(CASE WHEN processamento_audio = true THEN 1 END) as processamento_audio,
        COUNT(CASE WHEN suporte_slm = true THEN 1 END) as suporte_slm,
        AVG(preco_min_usd) as preco_medio,
        MAX(preco_max_usd) as preco_maximo,
        MIN(preco_min_usd) as preco_minimo
      FROM hardware
    `);

    res.json(stats.rows[0]);
  } catch (error) {
    console.error('Erro ao buscar estatísticas:', error);
    res.status(500).json({ error: error.message });
  }
};