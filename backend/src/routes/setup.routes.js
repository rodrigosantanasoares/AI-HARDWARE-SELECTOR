const express = require('express');
const router = express.Router();
const db = require('../config/database');
const bcrypt = require('bcryptjs');

router.post('/initialize', async (req, res) => {
  try {
    console.log('🔧 Iniciando setup do banco...');

    // Criar tabela usuarios
    await db.query(`
      CREATE TABLE IF NOT EXISTS usuarios (
        id SERIAL PRIMARY KEY,
        email VARCHAR(255) UNIQUE NOT NULL,
        senha_hash VARCHAR(255) NOT NULL,
        nome VARCHAR(255),
        role VARCHAR(50) DEFAULT 'user',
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
        preco_usd DECIMAL(10,2),
        visao_computacional BOOLEAN DEFAULT false,
        created_at TIMESTAMP DEFAULT NOW(),
        updated_at TIMESTAMP DEFAULT NOW()
      );
    `);

    // Verificar se admin existe
    const adminCheck = await db.query("SELECT id FROM usuarios WHERE email = 'admin@hardware.com'");
    
    if (adminCheck.rows.length === 0) {
      const senhaHash = await bcrypt.hash('admin123', 10);
      await db.query(
        "INSERT INTO usuarios (email, senha_hash, nome, role) VALUES ($1, $2, $3, 'admin')",
        ['admin@hardware.com', senhaHash, 'Administrador']
      );
    }

    // Verificar se tem hardwares
    const hwCheck = await db.query('SELECT COUNT(*) FROM hardware');
    
    if (parseInt(hwCheck.rows[0].count) === 0) {
      await db.query(`
        INSERT INTO hardware (nome, fabricante, categoria, npu_dedicada, npu_tops, ram_gb, consumo_watts_max, preco_usd, visao_computacional)
        VALUES 
          ('NVIDIA Jetson Orin Nano', 'NVIDIA', 'SBC', true, 40, 8, 15, 499, true),
          ('Raspberry Pi 5', 'Raspberry Pi', 'SBC', false, NULL, 8, 5, 80, true),
          ('Google Coral Dev Board', 'Google', 'SBC', true, 4, 4, 2.5, 150, true)
      `);
    }

    res.json({ 
      success: true, 
      message: 'Banco de dados configurado com sucesso!' 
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