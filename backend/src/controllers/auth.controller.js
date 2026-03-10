const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../config/database');

// Registrar novo usuário (apenas admin pode criar outros usuários)
exports.register = async (req, res) => {
  try {
    const { email, senha, nome, role = 'user' } = req.body;

    const userExists = await db.query(
      'SELECT id FROM usuarios WHERE email = $1',
      [email]
    );

    if (userExists.rows.length > 0) {
      return res.status(400).json({ error: 'Email já cadastrado' });
    }

    const senhaHash = await bcrypt.hash(senha, 10);

    const result = await db.query(
      `INSERT INTO usuarios (email, senha_hash, nome, role)
       VALUES ($1, $2, $3, $4)
       RETURNING id, email, nome, role, created_at`,
      [email, senhaHash, nome, role]
    );

    res.status(201).json({
      message: 'Usuário criado com sucesso',
      user: result.rows[0]
    });

  } catch (error) {
    console.error('Erro ao registrar usuário:', error);
    res.status(500).json({ error: 'Erro ao registrar usuário' });
  }
};

// Login
exports.login = async (req, res) => {
  try {
    const { email, senha } = req.body;

    const result = await db.query(
      'SELECT * FROM usuarios WHERE email = $1',
      [email]
    );

    if (result.rows.length === 0) {
      return res.status(401).json({ error: 'Credenciais inválidas' });
    }

    const user = result.rows[0];

    const senhaValida = await bcrypt.compare(senha, user.senha_hash);

    if (!senhaValida) {
      return res.status(401).json({ error: 'Credenciais inválidas' });
    }

    const token = jwt.sign(
      {
        id: user.id,
        email: user.email,
        role: user.role
      },
      process.env.JWT_SECRET,
      {
        expiresIn: '7d'
      }
    );

    res.json({
      message: 'Login realizado com sucesso',
      token,
      user: {
        id: user.id,
        email: user.email,
        nome: user.nome,
        role: user.role
      }
    });

  } catch (error) {
    console.error('Erro ao fazer login:', error);
    res.status(500).json({ error: 'Erro ao fazer login' });
  }
};

// Verificar se token é válido
exports.verify = async (req, res) => {
  try {
    const result = await db.query(
      'SELECT id, email, nome, role FROM usuarios WHERE id = $1',
      [req.userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Usuário não encontrado' });
    }

    res.json({
      valid: true,
      user: result.rows[0]
    });

  } catch (error) {
    console.error('Erro ao verificar token:', error);
    res.status(500).json({ error: 'Erro ao verificar token' });
  }
};

// Criar primeiro admin
exports.createFirstAdmin = async (req, res) => {
  try {
    const adminExists = await db.query(
      "SELECT id FROM usuarios WHERE role = 'admin' LIMIT 1"
    );

    if (adminExists.rows.length > 0) {
      return res.status(400).json({ error: 'Já existe um administrador cadastrado' });
    }

    const { email, senha, nome } = req.body;

    const senhaHash = await bcrypt.hash(senha, 10);

    const result = await db.query(
      `INSERT INTO usuarios (email, senha_hash, nome, role)
       VALUES ($1, $2, $3, 'admin')
       RETURNING id, email, nome, role`,
      [email, senhaHash, nome]
    );

    res.status(201).json({
      message: 'Administrador criado com sucesso',
      user: result.rows[0]
    });

  } catch (error) {
    console.error('Erro ao criar admin:', error);
    res.status(500).json({ error: 'Erro ao criar administrador' });
  }
};