# CodeWorkspace — AI-Powered Coding Platform

A full-stack AI-powered coding workspace where users can create, manage, and interact with coding projects across multiple environments.

## Features
- 3 Workspace Types — JavaScript, Python, Website Builder (HTML/CSS/JS + Tailwind)
- Authentication — Secure JWT-based signup and login
- Project Management — Create, open, and delete projects per workspace
- Code Editor — Monaco Editor (VS Code in the browser) with syntax highlighting
- File System — Create, edit, delete files within each project
- AI Chat — Claude AI assistant that reads your project files and answers questions
- Persistent Storage — All files and chat history saved in MongoDB

## Tech Stack
- Frontend: React, Vite, Tailwind CSS
- Editor: Monaco Editor
- Backend: Node.js, Express
- Database: MongoDB Atlas + Mongoose
- Auth: JWT + bcryptjs
- AI: Anthropic Claude API

## Setup Instructions

### 1. Clone the repository
```bash
git clone https://github.com/ssimalullah-arch/codeworkspace.git
cd codeworkspace
```

### 2. Backend Setup
```bash
cd backend
npm install
```

Create a `.env` file in the backend folder:
