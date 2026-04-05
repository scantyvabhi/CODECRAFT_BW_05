const express = require('express');
const router = express.Router();
const { createRoom, updateRoom, deleteRoom, getMyRooms, searchRooms } = require('../controllers/room.controller');
const { protect } = require('../middlewares/auth.middleware');

router.get('/search', searchRooms);           // public - no auth needed
router.get('/my-rooms', protect, getMyRooms); // private - auth needed
router.post('/', protect, createRoom);
router.put('/:id', protect, updateRoom);
router.delete('/:id', protect, deleteRoom);

module.exports = router;