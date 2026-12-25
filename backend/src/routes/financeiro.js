const express = require('express');
const router = express.Router();

router.get('/', (req, res) => {
  res.json({ message: 'Endpoint financeiro placeholder' });
});

module.exports = router;
