const express = require('express');
const router = express.Router();
const authController = require('../controllers/auth.controller');
const { authMiddleware, isAdmin } = require('../middlewares/auth.middleware');

// Rotas públicas
router.post('/login', authController.login);
router.post('/first-admin', authController.createFirstAdmin);

// Rotas protegidas
router.get('/verify', authMiddleware, authController.verify);

// Rotas admin
router.post('/register', authMiddleware, isAdmin, authController.register);

module.exports = router;