const express = require('express');
const router = express.Router();
const hardwareController = require('../controllers/hardware.controller');
const { authenticate, requireAdmin } = require('../middlewares/auth.middleware');
const { uploadSingle } = require('../middlewares/upload.middleware');

// Rotas públicas
router.get('/', hardwareController.getAll);
router.get('/search', hardwareController.search);
router.get('/stats', hardwareController.getStats);
router.get('/:id', hardwareController.getById);

// Rotas protegidas (admin)
router.post('/', 
  authenticate, 
  requireAdmin, 
  uploadSingle,
  hardwareController.create
);

router.put('/:id', 
  authenticate, 
  requireAdmin, 
  uploadSingle,
  hardwareController.update
);

router.delete('/:id', 
  authenticate, 
  requireAdmin, 
  hardwareController.delete
);

module.exports = router;