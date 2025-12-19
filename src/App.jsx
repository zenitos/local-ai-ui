import { useState, useRef } from 'react';
import ReactMarkdown from 'react-markdown';
import { Send, Bot, User, Loader2, Paperclip, FileUp } from 'lucide-react';

function App() {
  const [messages, setMessages] = useState([
    { role: 'bot', content: 'Hello! I am your local AI. Upload a document to teach me new things.' }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  
  // Reference to the hidden file input
  const fileInputRef = useRef(null);

  // 1. Handle Text Chat
  const sendMessage = async () => {
    if (!input.trim()) return;

    const userMessage = { role: 'user', content: input };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      // Use the proxy we set up in vite.config.js
      const response = await fetch(`/chat?message=${encodeURIComponent(input)}`);
      const data = await response.json();

      const botMessage = { role: 'bot', content: data.response };
      setMessages(prev => [...prev, botMessage]);
    } catch (error) {
      console.error('Error:', error);
      setMessages(prev => [...prev, { role: 'bot', content: 'Error: Could not connect to the backend.' }]);
    } finally {
      setIsLoading(false);
    }
  };

  // 2. Handle File Upload
  const handleFileUpload = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    const formData = new FormData();
    formData.append('file', file);

    try {
      const response = await fetch('/api/docs/upload', {
        method: 'POST',
        body: formData,
      });

      if (response.ok) {
        setMessages(prev => [...prev, { 
          role: 'bot', 
          content: `✅ **Successfully learned:** ${file.name}. You can now ask me questions about it!` 
        }]);
      } else {
        throw new Error('Upload failed');
      }
    } catch (error) {
      console.error('Upload Error:', error);
      setMessages(prev => [...prev, { role: 'bot', content: '❌ Error uploading document.' }]);
    } finally {
      setIsUploading(false);
      // Reset input so you can upload the same file again if needed
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  return (
    <div className="flex flex-col h-screen bg-gray-900 text-gray-100 font-sans">
      
      {/* HEADER */}
      <header className="p-4 bg-gray-800 border-b border-gray-700 shadow-md flex justify-between items-center">
        <h1 className="text-xl font-bold flex items-center gap-2">
          <Bot className="text-blue-400" /> 
          Local RAG SaaS
        </h1>
        {isUploading && <span className="text-sm text-yellow-400 animate-pulse flex gap-2"><Loader2 className="animate-spin" size={16}/> Learning...</span>}
      </header>

      {/* CHAT AREA */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((msg, index) => (
          <div key={index} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[80%] p-3 rounded-lg flex gap-3 ${
              msg.role === 'user' 
                ? 'bg-blue-600 text-white' 
                : 'bg-gray-700 text-gray-200'
            }`}>
              <div className="mt-1">
                {msg.role === 'user' ? <User size={18} /> : <Bot size={18} className="text-blue-300" />}
              </div>
              <div className="prose prose-invert text-sm">
                <ReactMarkdown>{msg.content}</ReactMarkdown>
              </div>
            </div>
          </div>
        ))}
        
        {isLoading && (
          <div className="flex justify-start">
            <div className="bg-gray-700 p-3 rounded-lg flex items-center gap-2">
              <Loader2 className="animate-spin text-blue-400" size={18} />
              <span className="text-gray-400 text-sm">Thinking...</span>
            </div>
          </div>
        )}
      </div>

      {/* INPUT AREA */}
      <div className="p-4 bg-gray-800 border-t border-gray-700">
        <div className="flex gap-2 max-w-4xl mx-auto items-end">
          
          {/* File Upload Button */}
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleFileUpload} 
            className="hidden" 
            accept=".txt,.pdf,.md" // Restrict file types
          />
          <button 
            onClick={() => fileInputRef.current?.click()}
            disabled={isUploading || isLoading}
            className="bg-gray-700 hover:bg-gray-600 text-gray-300 p-3 rounded-lg transition-colors border border-gray-600 mb-[1px]"
            title="Upload Document"
          >
            {isUploading ? <Loader2 className="animate-spin" size={20} /> : <Paperclip size={20} />}
          </button>

          {/* Text Input */}
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
            placeholder="Ask about your documents..."
            className="flex-1 bg-gray-900 border border-gray-600 rounded-lg px-4 py-3 focus:outline-none focus:border-blue-500 text-white"
            disabled={isLoading}
          />

          {/* Send Button */}
          <button 
            onClick={sendMessage}
            disabled={isLoading || !input.trim()}
            className="bg-blue-600 hover:bg-blue-700 text-white p-3 rounded-lg transition-colors disabled:opacity-50 mb-[1px]"
          >
            <Send size={20} />
          </button>
        </div>
      </div>
    </div>
  );
}

export default App;