const express = require('express');
const router = express.Router();
const valorantRoute = require('./valorant.route');

router.use(valorantRoute);

router.get('/', (req, res) => {
    res.render('pages/index', { title: 'Home' });
});
router.get('/storage', (req, res) => {
    res.render('pages/storage', { title: 'Storage' });
});
router.get('/contact', (req, res) => {
    res.render('pages/contact', { title: 'Contact' });
});

module.exports = router;