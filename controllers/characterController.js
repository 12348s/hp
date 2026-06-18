const Character = require('../models/Character');
const cloudinary = require('../config/cloudinary');

// Helper to upload a buffer to Cloudinary
const uploadFromBuffer = (buffer) =>
  new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream({ folder: 'harry-potter-characters' }, (error, result) => {
      if (error) return reject(error);
      resolve(result);
    });
    stream.end(buffer);
  });

// GET /api/characters
// Supports optional ?house=Gryffindor and ?search=harry query params.
exports.getCharacters = async (req, res) => {
  try {
    const { house, search } = req.query;
    const filter = {};
    if (house) filter.house = house;
    if (search) filter.name = { $regex: search, $options: 'i' }; // case-insensitive

    const characters = await Character.find(filter).sort({ createdAt: -1 });
    res.json(characters);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/characters/:id
exports.getCharacter = async (req, res) => {
  try {
    const character = await Character.findById(req.params.id);
    if (!character) return res.status(404).json({ message: 'Character not found' });
    res.json(character);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// POST /api/characters   (auth required, accepts an "image" file)
exports.createCharacter = async (req, res) => {
  try {
    const data = { ...req.body, createdBy: req.user._id };
    if (req.file && req.file.buffer) {
      const result = await uploadFromBuffer(req.file.buffer);
      data.image = result.secure_url;
    }

    const character = await Character.create(data);
    res.status(201).json(character);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

// PUT /api/characters/:id   (auth required; only the creator can edit)
exports.updateCharacter = async (req, res) => {
  try {
    const character = await Character.findById(req.params.id);
    if (!character) return res.status(404).json({ message: 'Character not found' });

    if (character.createdBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'You can only edit characters you created' });
    }

    Object.assign(character, req.body);
    if (req.file && req.file.buffer) {
      const result = await uploadFromBuffer(req.file.buffer);
      character.image = result.secure_url;
    }

    const updated = await character.save();
    res.json(updated);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

// DELETE /api/characters/:id   (auth required; only the creator can delete)
exports.deleteCharacter = async (req, res) => {
  try {
    const character = await Character.findById(req.params.id);
    if (!character) return res.status(404).json({ message: 'Character not found' });

    if (character.createdBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'You can only delete characters you created' });
    }

    await character.deleteOne();
    res.json({ message: 'Character removed' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
