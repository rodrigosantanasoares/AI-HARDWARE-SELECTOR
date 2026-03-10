const express = require('express');
const router = express.Router();
const hardwareController = require('../controllers/hardware.controller');
const { authMiddleware, isAdmin } = require('../middlewares/auth.middleware');
const { uploadSingle } = require('../middlewares/upload.middleware');

// Rotas públicas
router.get('/', hardwareController.getAll);
router.get('/search', hardwareController.search);
router.get('/stats', hardwareController.getStats);
router.get('/:id', hardwareController.getById);

// Rotas protegidas (admin)
router.post('/', 
  authMiddleware, 
  isAdmin, 
  uploadSingle,
  hardwareController.create
);

router.put('/:id', 
  authMiddleware, 
  isAdmin, 
  uploadSingle,
  hardwareController.update
);

router.delete('/:id', 
  authMiddleware, 
  isAdmin, 
  hardwareController.delete
);

module.exports = router;
