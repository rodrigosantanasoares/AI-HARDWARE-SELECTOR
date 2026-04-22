const express = require('express');
const router = express.Router();
const authController = require('../controllers/auth.controller');
const { authenticate } = require('../middlewares/auth.middleware');

// Rota de login
router.post('/login', authController.login);

// Verificar token (protegida)
router.get('/verify', authenticate, authController.verify);

module.exports = router;