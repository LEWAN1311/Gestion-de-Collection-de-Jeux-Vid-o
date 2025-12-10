const express = require('express');
const router = express.Router();
const gameController = require('../controllers/gameController');

router.get('/games/export', gameController.exportGames);
router.get('/games', gameController.getGames);
router.post('/games', gameController.createGame);
router.get('/games/:id', gameController.getGameById);
router.put('/games/:id', gameController.updateGame);
router.delete('/games/:id', gameController.deleteGame);
router.get('/stats', gameController.statsGames);
router.get('/games/:id/favorite', gameController.toggleFavorite);

module.exports = router;