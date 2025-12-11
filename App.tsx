import React, { useState, useRef, useEffect } from 'react';
import { FileUploader } from './components/FileUploader';
import { ChatMessage } from './components/ChatMessage';
import { UploadedFile, Message, FileSlot } from './types';
import { readFileContent } from './utils/fileHelpers';
import { generateAnalysisStream } from './services/geminiService';
import { Send, Plus, Trash2, Sparkles, MessageSquare } from 'lucide-react';

const App: React.FC = () => {
  const [file1, setFile1] = useState<UploadedFile | null>(null);
  const [file2, setFile2] = useState<UploadedFile | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [isStreaming, setIsStreaming] = useState(false);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isStreaming]);

  // Adjust textarea height automatically
  useEffect(() => {
    if (inputRef.current) {
      inputRef.current.style.height = 'auto';
      inputRef.current.style.height = inputRef.current.scrollHeight + 'px';
    }
  }, [input]);

  const handleFileUpload = async (file: File, slot: FileSlot) => {
    try {
      const { content, type } = await readFileContent(file);
      const uploadedFile: UploadedFile = {
        id: Math.random().toString(36).substr(2, 9),
        file,
        content,
        type
      };

      if (slot === FileSlot.ONE) setFile1(uploadedFile);
      else setFile2(uploadedFile);
    } catch (error) {
      console.error("Error reading file:", error);
      alert("Failed to read file. Please ensure it is a valid text or image file.");
    }
  };

  const handleSendMessage = async () => {
    if ((!input.trim() && (file1 || file2)) || isProcessing) return;
    if (!file1 && !file2) {
      alert("Please upload at least one file to analyze.");
      return;
    }

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: input.trim(),
      timestamp: Date.now()
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsProcessing(true);
    setIsStreaming(true);

    // Placeholder for bot response
    const botMessageId = (Date.now() + 1).toString();
    setMessages(prev => [...prev, {
      id: botMessageId,
      role: 'model',
      content: '', // Start empty
      timestamp: Date.now()
    }]);

    try {
      const stream = generateAnalysisStream(file1, file2, userMessage.content);
      let fullResponse = '';

      for await (const chunk of stream) {
        fullResponse += chunk;
        setMessages(prev => prev.map(msg => 
          msg.id === botMessageId ? { ...msg, content: fullResponse } : msg
        ));
      }
    } catch (error) {
      setMessages(prev => prev.map(msg => 
        msg.id === botMessageId 
          ? { ...msg, content: "Sorry, I encountered an error while processing your request. Please check if your files are too large or the format is supported.", isError: true } 
          : msg
      ));
    } finally {
      setIsProcessing(false);
      setIsStreaming(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const clearChat = () => {
    if (window.confirm("Are you sure you want to clear the conversation history?")) {
      setMessages([]);
    }
  };

  return (
    <div className="flex flex-col h-screen max-w-6xl mx-auto bg-slate-50 relative">
      {/* Header */}
      <header className="flex-none px-6 py-4 bg-white border-b border-slate-200 flex justify-between items-center z-10 sticky top-0">
        <div className="flex items-center gap-2">
          <div className="bg-gradient-to-tr from-blue-600 to-emerald-500 p-2 rounded-lg">
            <Sparkles className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="font-bold text-xl text-slate-800 tracking-tight">DuoFile Analyst</h1>
            <p className="text-xs text-slate-500">AI-Powered File Verification & Calculation</p>
          </div>
        </div>
        
        {messages.length > 0 && (
          <button 
            onClick={clearChat}
            className="text-slate-400 hover:text-red-500 transition-colors p-2"
            title="Clear Chat"
          >
            <Trash2 className="w-5 h-5" />
          </button>
        )}
      </header>

      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto p-4 md:p-6 scrollbar-hide flex flex-col gap-6">
        
        {/* File Upload Section */}
        <section className="flex flex-col md:flex-row gap-4 w-full flex-none">
          <div className="flex-1">
            <FileUploader 
              label="File A (Reference)" 
              file={file1} 
              onFileSelect={(f) => handleFileUpload(f, FileSlot.ONE)}
              onRemove={() => setFile1(null)}
              disabled={isProcessing}
            />
          </div>
          <div className="flex items-center justify-center">
            <div className="w-8 h-0.5 bg-slate-300 md:w-0.5 md:h-8 hidden md:block"></div>
          </div>
          <div className="flex-1">
            <FileUploader 
              label="File B (Comparison)" 
              file={file2} 
              onFileSelect={(f) => handleFileUpload(f, FileSlot.TWO)}
              onRemove={() => setFile2(null)}
              disabled={isProcessing}
            />
          </div>
        </section>

        {/* Empty State / Hints */}
        {messages.length === 0 && (
          <div className="flex-1 flex flex-col items-center justify-center text-center opacity-60 mt-10">
            <MessageSquare className="w-12 h-12 text-slate-300 mb-4" />
            <h3 className="text-lg font-medium text-slate-700">Ready to Analyze</h3>
            <p className="max-w-md text-sm text-slate-500 mt-2">
              Upload your files above. Try commands like:
            </p>
            <div className="mt-4 flex flex-wrap justify-center gap-2">
              <span className="bg-white border border-slate-200 px-3 py-1 rounded-full text-xs text-slate-600">Compare row counts</span>
              <span className="bg-white border border-slate-200 px-3 py-1 rounded-full text-xs text-slate-600">Find price differences > 10%</span>
              <span className="bg-white border border-slate-200 px-3 py-1 rounded-full text-xs text-slate-600">Verify total revenue matches</span>
            </div>
          </div>
        )}

        {/* Chat History */}
        <div className="flex flex-col w-full max-w-4xl mx-auto">
          {messages.map((msg) => (
            <ChatMessage key={msg.id} message={msg} />
          ))}
          <div ref={messagesEndRef} className="h-4" />
        </div>

      </main>

      {/* Input Area */}
      <footer className="flex-none bg-white border-t border-slate-200 p-4">
        <div className="max-w-4xl mx-auto relative flex items-end gap-2 bg-slate-50 border border-slate-300 rounded-3xl p-2 shadow-sm focus-within:ring-2 focus-within:ring-blue-100 focus-within:border-blue-400 transition-all">
          <textarea
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={file1 || file2 ? "Ask a question about the files..." : "Upload a file to get started..."}
            className="flex-1 bg-transparent border-none outline-none resize-none max-h-32 min-h-[44px] py-3 px-4 text-slate-700 placeholder:text-slate-400"
            disabled={isProcessing || (!file1 && !file2)}
            rows={1}
          />
          <button 
            onClick={handleSendMessage}
            disabled={isProcessing || (!input.trim() && !file1 && !file2)}
            className={`
              p-3 rounded-full mb-0.5 transition-all duration-200 flex-shrink-0
              ${(!input.trim() || isProcessing) 
                ? 'bg-slate-200 text-slate-400 cursor-not-allowed' 
                : 'bg-blue-600 text-white hover:bg-blue-700 shadow-md transform hover:scale-105 active:scale-95'}
            `}
          >
            <Send className="w-5 h-5" />
          </button>
        </div>
        <div className="text-center mt-2">
          <p className="text-[10px] text-slate-400">
            Powered by Gemini 2.5 Flash. Uploaded files are processed in-memory and sent to Google Cloud for analysis.
          </p>
        </div>
      </footer>
    </div>
  );
};

export default App;
