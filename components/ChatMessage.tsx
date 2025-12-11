import React from 'react';
import { Message } from '../types';
import { Bot, User, AlertCircle } from 'lucide-react';

interface ChatMessageProps {
  message: Message;
}

export const ChatMessage: React.FC<ChatMessageProps> = ({ message }) => {
  const isUser = message.role === 'user';
  
  return (
    <div className={`flex w-full ${isUser ? 'justify-end' : 'justify-start'} mb-6`}>
      <div className={`flex max-w-[85%] md:max-w-[75%] ${isUser ? 'flex-row-reverse' : 'flex-row'} gap-3`}>
        
        {/* Avatar */}
        <div className={`
          flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center
          ${isUser ? 'bg-blue-600' : message.isError ? 'bg-red-500' : 'bg-emerald-600'}
        `}>
          {isUser ? (
            <User className="w-5 h-5 text-white" />
          ) : message.isError ? (
            <AlertCircle className="w-5 h-5 text-white" />
          ) : (
            <Bot className="w-5 h-5 text-white" />
          )}
        </div>

        {/* Bubble */}
        <div className={`
          flex flex-col p-4 rounded-2xl text-sm leading-relaxed shadow-sm
          ${isUser 
            ? 'bg-blue-600 text-white rounded-tr-none' 
            : message.isError
              ? 'bg-red-50 border border-red-200 text-red-800 rounded-tl-none'
              : 'bg-white border border-slate-200 text-slate-800 rounded-tl-none'
          }
        `}>
          <div className="whitespace-pre-wrap break-words font-sans">
            {message.content}
          </div>
          <span className={`text-[10px] mt-2 opacity-70 ${isUser ? 'text-blue-100' : 'text-slate-400'}`}>
            {new Date(message.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </span>
        </div>

      </div>
    </div>
  );
};
