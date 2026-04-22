const jwt = require('jsonwebtoken');

// Middleware para verificar se o usuário está autenticado
const authenticate = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    
    if (!authHeader) {
      return res.status(401).json({ error: 'Token não fornecido' });
    }

    const parts = authHeader.split(' ');
    
    if (parts.length !== 2) {
      return res.status(401).json({ error: 'Token mal formatado' });
    }

    const [scheme, token] = parts;

    if (!/^Bearer$/i.test(scheme)) {
      return res.status(401).json({ error: 'Token mal formatado' });
    }

    jwt.verify(token, process.env.JWT_SECRET, (err, decoded) => {
      if (err) {
        return res.status(401).json({ error: 'Token inválido ou expirado' });
      }

      req.userId = decoded.id;
      req.userEmail = decoded.email;
      req.isAdmin = decoded.is_admin;  // CORRIGIDO: usa is_admin em vez de role

      return next();
    });

  } catch (error) {
    return res.status(401).json({ error: 'Erro na autenticação' });
  }
};

// Middleware para verificar se o usuário é admin
const requireAdmin = (req, res, next) => {
  if (!req.isAdmin) {  // CORRIGIDO: verifica is_admin (boolean)
    return res.status(403).json({ error: 'Acesso negado. Apenas administradores.' });
  }
  next();
};

module.exports = { authenticate, requireAdmin };