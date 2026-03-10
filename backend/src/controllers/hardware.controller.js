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
      categoria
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
      query += ` AND preco_usd <= $${paramIndex}`;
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
    const {
      nome, fabricante, categoria, npu_dedicada, npu_tops,
      cpu_cores, cpu_freq_ghz, gpu_cores,
      ram_gb, ram_tipo, storage_gb, storage_tipo,
      largura_banda_gbps, interfaces, wireless,
      consumo_watts_idle, consumo_watts_max, voltagem,
      visao_computacional, processamento_audio, suporte_slm,
      preco_usd, disponibilidade, datasheet_url,
      bluetooth, wifi, dimensoes, temperatura_operacao,
      peso_gramas, pinos_gpio
    } = req.body;

    const image_url = req.file ? `/uploads/hardware/${req.file.filename}` : null;

    const result = await db.query(
      `INSERT INTO hardware (
        nome, fabricante, categoria, image_url,
        npu_dedicada, npu_tops, cpu_cores, cpu_freq_ghz, gpu_cores,
        ram_gb, ram_tipo, storage_gb, storage_tipo,
        largura_banda_gbps, interfaces, wireless,
        consumo_watts_idle, consumo_watts_max, voltagem,
        visao_computacional, processamento_audio, suporte_slm,
        preco_usd, disponibilidade, datasheet_url,
        bluetooth, wifi, dimensoes, temperatura_operacao,
        peso_gramas, pinos_gpio
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21, $22, $23, $24, $25, $26, $27, $28, $29, $30, $31)
      RETURNING *`,
      [
        nome, fabricante, categoria, image_url,
        npu_dedicada, npu_tops, cpu_cores, cpu_freq_ghz, gpu_cores,
        ram_gb, ram_tipo, storage_gb, storage_tipo,
        largura_banda_gbps, interfaces, wireless,
        consumo_watts_idle, consumo_watts_max, voltagem,
        visao_computacional, processamento_audio, suporte_slm,
        preco_usd, disponibilidade, datasheet_url,
        bluetooth, wifi, dimensoes, temperatura_operacao,
        peso_gramas, pinos_gpio
      ]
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
        AVG(preco_usd) as preco_medio,
        MAX(preco_usd) as preco_maximo,
        MIN(preco_usd) as preco_minimo
      FROM hardware
    `);

    res.json(stats.rows[0]);
  } catch (error) {
    console.error('Erro ao buscar estatísticas:', error);
    res.status(500).json({ error: error.message });
  }
};
