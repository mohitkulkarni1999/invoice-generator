const express = require('express');
const router = express.Router();
const clientController = require('../controllers/clientController');
const { authenticate } = require('../middleware/auth');
const { validate, schemas } = require('../middleware/validation');

// All routes require authentication
router.use(authenticate);

router.get('/stats', clientController.getClientStats);
router.get('/', clientController.getClients);
router.get('/:id', clientController.getClient);
router.post('/', validate(schemas.client), clientController.createClient);
router.put('/:id', validate(schemas.client), clientController.updateClient);
router.delete('/:id', clientController.deleteClient);

module.exports = router;
