const express = require('express');
const router = express.Router();
const { createItem, getItems } = require('../controllers/itemController');
const { protect } = require('../middleware/auth');

router.get('/', protect, getItems);
router.post('/', protect, createItem);

module.exports = router;