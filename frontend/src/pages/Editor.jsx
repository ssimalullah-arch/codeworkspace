import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import MonacoEditor from '@monaco-editor/react'
import api from '../api'

export default function Editor() {
  const { projectId } = useParams()
  const navigate = useNavigate()
  const [files, setFiles] = useState([])
  const [activeFile, setActiveFile] = useState(null)
  const [messages, setMessages] = useState([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [newFileName, setNewFileName] = useState('')
  const [showNewFile, setShowNewFile] = useState(false)

  useEffect(() => {
    fetchFiles()
    fetchChat()
  }, [projectId])

  const fetchFiles = async () => {
    const res = await api.get(`/files/${projectId}`)
    setFiles(res.data)
    if (res.data.length > 0) setActiveFile(res.data[0])
  }

  const fetchChat = async () => {
    const res = await api.get(`/chat/${projectId}`)
    setMessages(res.data)
  }

  const saveFile = async (content) => {
    if (!activeFile) return
    const updated = { ...activeFile, content }
    setActiveFile(updated)
    setFiles(files.map(f => f._id === updated._id ? updated : f))
    await api.put(`/files/${activeFile._id}`, { content })
  }

  const createFile = async () => {
    if (!newFileName.trim()) return
    const ext = newFileName.split('.').pop()
    const langMap = { js: 'javascript', py: 'python', html: 'html', css: 'css', ts: 'typescript' }
    const language = langMap[ext] || 'javascript'
    const res = await api.post('/files', { name: newFileName, content: '', language, projectId })
    setFiles([...files, res.data])
    setActiveFile(res.data)
    setNewFileName('')
    setShowNewFile(false)
  }

  const deleteFile = async (id) => {
    await api.delete(`/files/${id}`)
    const remaining = files.filter(f => f._id !== id)
    setFiles(remaining)
    setActiveFile(remaining[0] || null)
  }

  const sendMessage = async () => {
    if (!input.trim()) return
    setLoading(true)
    const res = await api.post(`/chat/${projectId}`, { message: input })
    setMessages(res.data.messages)
    setInput('')
    setLoading(false)
  }

  return (
    <div className="h-screen bg-gray-950 text-white flex flex-col">
      {/* Top bar */}
      <div className="border-b border-gray-800 px-4 py-2 flex items-center gap-4">
        <button onClick={() => navigate('/')} className="text-gray-400 hover:text-white transition">← Back</button>
        <span className="text-gray-500">|</span>
        <span className="text-sm text-gray-300">{activeFile?.name || 'No file selected'}</span>
      </div>

      <div className="flex flex-1 overflow-hidden">
        {/* File Sidebar */}
        <div className="w-48 bg-gray-900 border-r border-gray-800 flex flex-col">
          <div className="px-3 py-2 flex items-center justify-between border-b border-gray-800">
            <span className="text-xs text-gray-500 uppercase font-semibold">Files</span>
            <button onClick={() => setShowNewFile(true)} className="text-gray-400 hover:text-white text-lg">+</button>
          </div>
          {showNewFile && (
            <div className="px-2 py-2 border-b border-gray-800">
              <input
                autoFocus
                type="text"
                placeholder="filename.js"
                className="w-full bg-gray-800 text-white text-xs rounded px-2 py-1 border border-gray-600 focus:outline-none"
                value={newFileName}
                onChange={e => setNewFileName(e.target.value)}
                onKeyDown={e => { if (e.key === 'Enter') createFile(); if (e.key === 'Escape') setShowNewFile(false) }}
              />
            </div>
          )}
          <div className="flex-1 overflow-y-auto">
            {files.map(f => (
              <div
                key={f._id}
                onClick={() => setActiveFile(f)}
                className={`px-3 py-2 text-sm cursor-pointer flex items-center justify-between group ${activeFile?._id === f._id ? 'bg-gray-800 text-white' : 'text-gray-400 hover:bg-gray-800 hover:text-white'}`}
              >
                <span className="truncate">{f.name}</span>
                <button
                  onClick={e => { e.stopPropagation(); deleteFile(f._id) }}
                  className="opacity-0 group-hover:opacity-100 text-gray-600 hover:text-red-400 text-xs"
                >✕</button>
              </div>
            ))}
          </div>
        </div>

        {/* Editor */}
        <div className="flex-1 flex flex-col">
          {activeFile ? (
            <MonacoEditor
              height="100%"
              language={activeFile.language || 'javascript'}
              value={activeFile.content || ''}
              theme="vs-dark"
              onChange={saveFile}
              options={{ fontSize: 14, minimap: { enabled: false }, padding: { top: 16 } }}
            />
          ) : (
            <div className="flex-1 flex items-center justify-center text-gray-500">
              <div className="text-center">
                <p className="text-4xl mb-3">📄</p>
                <p>Create a file to start coding</p>
                <button onClick={() => setShowNewFile(true)} className="mt-3 bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded-lg text-sm transition">+ New File</button>
              </div>
            </div>
          )}
        </div>

        {/* Chat Panel */}
        <div className="w-80 bg-gray-900 border-l border-gray-800 flex flex-col">
          <div className="px-4 py-3 border-b border-gray-800">
            <h3 className="font-semibold text-sm">AI Assistant</h3>
            <p className="text-xs text-gray-500 mt-0.5">Ask about your code</p>
          </div>
          <div className="flex-1 overflow-y-auto p-3 space-y-3">
            {messages.length === 0 && (
              <p className="text-gray-500 text-xs text-center mt-4">Ask the AI anything about your project</p>
            )}
            {messages.map((m, i) => (
              <div key={i} className={`rounded-xl px-3 py-2 text-sm ${m.role === 'user' ? 'bg-blue-600 ml-4' : 'bg-gray-800 mr-4'}`}>
                <p className="text-xs font-semibold mb-1 opacity-70">{m.role === 'user' ? 'You' : 'AI'}</p>
                <p className="whitespace-pre-wrap text-xs">{m.content}</p>
              </div>
            ))}
            {loading && <div className="bg-gray-800 rounded-xl px-3 py-2 mr-4"><p className="text-xs text-gray-400">Thinking...</p></div>}
          </div>
          <div className="p-3 border-t border-gray-800">
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Ask AI..."
                className="flex-1 bg-gray-800 text-white text-sm rounded-lg px-3 py-2 border border-gray-700 focus:outline-none focus:border-blue-500"
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && sendMessage()}
              />
              <button onClick={sendMessage} disabled={loading} className="bg-blue-600 hover:bg-blue-700 px-3 py-2 rounded-lg text-sm transition disabled:opacity-50">→</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}