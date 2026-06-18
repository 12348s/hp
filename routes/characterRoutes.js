const express = require('express');
const router = express.Router();
const {
  getCharacters,
  getCharacter,
  createCharacter,
  updateCharacter,
  deleteCharacter,
} = require('../controllers/characterController');
const { protect } = require('../middleware/auth');
const upload = require('../middleware/upload');


router
  .route('/')
  .get(getCharacters)
  .post(protect, upload.single('image'), createCharacter);

router
  .route('/:id')
  .get(getCharacter)
  .put(protect, upload.single('image'), updateCharacter)
  .delete(protect, deleteCharacter);

module.exports = router;
