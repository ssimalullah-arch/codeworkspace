const express = require('express');
const router = express.Router();
const File = require('../models/File');
const auth = require('../middleware/auth');

router.get('/:projectId', auth, async (req, res) => {
  try {
    const files = await File.find({ projectId: req.params.projectId, userId: req.userId });
    res.json(files);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/', auth, async (req, res) => {
  try {
    const { name, content, language, projectId } = req.body;
    const file = await File.create({ name, content, language, projectId, userId: req.userId });
    res.json(file);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.put('/:id', auth, async (req, res) => {
  try {
    const { content, name } = req.body;
    const file = await File.findOneAndUpdate(
      { _id: req.params.id, userId: req.userId },
      { content, name },
      { new: true }
    );
    res.json(file);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.delete('/:id', auth, async (req, res) => {
  try {
    await File.findOneAndDelete({ _id: req.params.id, userId: req.userId });
    res.json({ message: 'Deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;