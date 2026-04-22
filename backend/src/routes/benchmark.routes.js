const express = require('express');
const router = express.Router();
const db = require('../config/database');
const { authenticate, requireAdmin } = require('../middlewares/auth.middleware');

// GET /api/benchmarks?hardware_id=X
router.get('/', async (req, res) => {
  try {
    const { hardware_id } = req.query;
    let query = `
      SELECT b.*, h.nome as hardware_nome, h.categoria
      FROM benchmarks b
      JOIN hardware h ON b.hardware_id = h.id
    `;
    const params = [];
    if (hardware_id) {
      query += ' WHERE b.hardware_id = $1';
      params.push(hardware_id);
    }
    query += ' ORDER BY b.modelo_ia, b.metrica';
    const result = await db.query(query, params);
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ message: 'Erro ao buscar benchmarks', error: error.message });
  }
});

// GET /api/benchmarks/compare?modelo_ia=YOLOv8n&metrica=fps
router.get('/compare', async (req, res) => {
  try {
    const { modelo_ia, metrica } = req.query;
    if (!modelo_ia || !metrica) {
      return res.status(400).json({ message: 'modelo_ia e metrica são obrigatórios' });
    }
    const result = await db.query(`
      SELECT b.valor, b.precisao, b.resolucao, h.nome as hardware_nome, h.categoria, h.id as hardware_id
      FROM benchmarks b
      JOIN hardware h ON b.hardware_id = h.id
      WHERE b.modelo_ia = $1 AND b.metrica = $2
      ORDER BY b.valor DESC
    `, [modelo_ia, metrica]);
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ message: 'Erro ao buscar comparação', error: error.message });
  }
});

// GET /api/benchmarks/models — unique model/metric combinations across all benchmarks
router.get('/models', async (req, res) => {
  try {
    const result = await db.query(`
      SELECT DISTINCT modelo_ia, tarefa, metrica
      FROM benchmarks
      ORDER BY modelo_ia, tarefa, metrica
    `);
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ message: 'Erro', error: error.message });
  }
});

// POST /api/benchmarks (single)
router.post('/', authenticate, requireAdmin, async (req, res) => {
  try {
    const { hardware_id, modelo_ia, tarefa, metrica, valor, precisao, resolucao, notas } = req.body;
    if (!hardware_id || !modelo_ia || !metrica || valor === undefined || valor === null || valor === '') {
      return res.status(400).json({ message: 'hardware_id, modelo_ia, metrica e valor são obrigatórios' });
    }
    const result = await db.query(`
      INSERT INTO benchmarks (hardware_id, modelo_ia, tarefa, metrica, valor, precisao, resolucao, notas)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
      RETURNING *
    `, [hardware_id, modelo_ia, tarefa || null, metrica, parseFloat(valor), precisao || null, resolucao || null, notas || null]);
    res.status(201).json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ message: 'Erro ao criar benchmark', error: error.message });
  }
});

// POST /api/benchmarks/bulk — array of rows parsed from CSV on frontend
router.post('/bulk', authenticate, requireAdmin, async (req, res) => {
  try {
    const { hardware_id, rows } = req.body;
    if (!hardware_id || !rows || !Array.isArray(rows) || rows.length === 0) {
      return res.status(400).json({ message: 'hardware_id e rows são obrigatórios' });
    }
    let inserted = 0;
    for (const row of rows) {
      if (!row.modelo_ia || !row.metrica || row.valor === undefined || row.valor === '') continue;
      await db.query(`
        INSERT INTO benchmarks (hardware_id, modelo_ia, tarefa, metrica, valor, precisao, resolucao, notas)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
      `, [
        hardware_id,
        row.modelo_ia,
        row.tarefa || null,
        row.metrica,
        parseFloat(row.valor),
        row.precisao || null,
        row.resolucao || null,
        row.notas || null
      ]);
      inserted++;
    }
    res.json({ message: `${inserted} benchmarks inseridos com sucesso`, inserted });
  } catch (error) {
    res.status(500).json({ message: 'Erro ao inserir benchmarks em lote', error: error.message });
  }
});

// PUT /api/benchmarks/:id
router.put('/:id', authenticate, requireAdmin, async (req, res) => {
  try {
    const { modelo_ia, tarefa, metrica, valor, precisao, resolucao, notas } = req.body;
    const result = await db.query(`
      UPDATE benchmarks
      SET modelo_ia=$1, tarefa=$2, metrica=$3, valor=$4, precisao=$5, resolucao=$6, notas=$7
      WHERE id=$8
      RETURNING *
    `, [modelo_ia, tarefa || null, metrica, parseFloat(valor), precisao || null, resolucao || null, notas || null, req.params.id]);
    if (result.rows.length === 0) return res.status(404).json({ message: 'Benchmark não encontrado' });
    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ message: 'Erro ao atualizar benchmark', error: error.message });
  }
});

// DELETE /api/benchmarks/:id
router.delete('/:id', authenticate, requireAdmin, async (req, res) => {
  try {
    const result = await db.query('DELETE FROM benchmarks WHERE id=$1 RETURNING id', [req.params.id]);
    if (result.rows.length === 0) return res.status(404).json({ message: 'Benchmark não encontrado' });
    res.json({ message: 'Benchmark deletado com sucesso' });
  } catch (error) {
    res.status(500).json({ message: 'Erro ao deletar benchmark', error: error.message });
  }
});

module.exports = router;
