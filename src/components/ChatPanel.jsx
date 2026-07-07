import { useEffect, useRef } from 'react';
import { Send, Bot, User, Loader2 } from 'lucide-react';
import './ChatPanel.css';

export default function ChatPanel({ messages, input, handleInputChange, handleSubmit, isLoading }) {
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Lọc ra nội dung giải thích, bỏ qua phần code block
  const renderMessageContent = (content) => {
    // Nếu có code block, ta chỉ lấy phần giải thích phía trước hoặc sau
    const textOnly = content.replace(/```(lisp|csharp)[\s\S]*?```/g, '[Đoạn mã đã được chuyển sang Code Workspace]');
    return textOnly;
  };

  return (
    <div className="chat-panel glass-panel">
      <div className="chat-header">
        <h3>Thuật toán & Giải thích</h3>
      </div>
      
      <div className="messages-container">
        {messages.map(m => (
          <div key={m.id} className={`message-wrapper ${m.role}`}>
            <div className="message-avatar">
              {m.role === 'user' ? <User size={18} /> : <Bot size={18} />}
            </div>
            <div className="message-bubble">
              <div className="message-content">
                {m.role === 'system' ? (
                  <span className="text-secondary">{m.content.replace('System: ', '')}</span>
                ) : (
                  renderMessageContent(m.content)
                )}
              </div>
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="message-wrapper assistant">
            <div className="message-avatar"><Bot size={18} /></div>
            <div className="message-bubble loading-bubble">
              <Loader2 className="spinner" size={16} />
              <span>Đang phân tích hình học...</span>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <form onSubmit={handleSubmit} className="input-area">
        <input
          value={input}
          onChange={handleInputChange}
          placeholder="Nhập yêu cầu, ví dụ: Vẽ 10 hình tròn đồng tâm..."
          className="chat-input"
          disabled={isLoading}
        />
        <button type="submit" disabled={isLoading || !input.trim()} className="send-btn">
          <Send size={18} />
        </button>
      </form>
    </div>
  );
}
