const express = require('express');
const router = express.Router();
const Anthropic = require('@anthropic-ai/sdk');
const Chat = require('../models/Chat');
const File = require('../models/File');
const auth = require('../middleware/auth');

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

router.get('/:projectId', auth, async (req, res) => {
  try {
    let chat = await Chat.findOne({ projectId: req.params.projectId, userId: req.userId });
    res.json(chat ? chat.messages : []);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/:projectId', auth, async (req, res) => {
  try {
    const { message } = req.body;
    const files = await File.find({ projectId: req.params.projectId, userId: req.userId });
    const fileContext = files.map(f => `File: ${f.name}\n\`\`\`\n${f.content}\n\`\`\``).join('\n\n');

    let chat = await Chat.findOne({ projectId: req.params.projectId, userId: req.userId });
    if (!chat) chat = await Chat.create({ projectId: req.params.projectId, userId: req.userId, messages: [] });

    chat.messages.push({ role: 'user', content: message });

    const response = await client.messages.create({
      model: 'claude-sonnet-4-6',
      max_tokens: 1024,
      system: `You are an AI coding assistant. The user has the following project files:\n\n${fileContext}\n\nHelp them with their code questions, suggest improvements, and explain concepts clearly.`,
      messages: chat.messages.slice(-10).map(m => ({ role: m.role, content: m.content })),
    });

    const reply = response.content[0].text;
    chat.messages.push({ role: 'assistant', content: reply });
    await chat.save();

    res.json({ reply, messages: chat.messages });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;