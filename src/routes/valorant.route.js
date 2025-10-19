const express = require('express');
const router = express.Router();
const getPricesController = require('../controllers/valorant/get-prices.controller');

router.get('/vaniiovn/vapi/apex/v2/valorant/get-prices', (req, res) => {
    getPricesController.refreshPrices(req, res);
});

module.exports = router;