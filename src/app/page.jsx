'use client';

import { useChat } from 'ai/react';
import ChatPanel from '@/components/ChatPanel';
import CodeWorkspace from '@/components/CodeWorkspace';
import './page.css';

export default function Home() {
  const { messages, input, handleInputChange, handleSubmit, isLoading } = useChat({
    api: '/api/chat',
    initialMessages: [
      {
        id: '1',
        role: 'system',
        content: 'System: Xin chào, tôi là AI Assistant chuyên tạo script AutoCAD (AutoLISP/C#). Hãy mô tả hình học bạn muốn vẽ.'
      }
    ]
  });

  // Extract the latest AI message containing code (if any)
  // Our prompt will instruct the AI to wrap code in ```lisp or ```csharp blocks
  const latestAiMessage = [...messages].reverse().find(m => m.role === 'assistant' && m.content.includes('```'));
  const fullContent = latestAiMessage ? latestAiMessage.content : '';

  // Extract code and explanation
  let code = '';
  let language = 'lisp';
  
  if (fullContent) {
    const codeMatch = fullContent.match(/```(lisp|csharp)\n([\s\S]*?)```/);
    if (codeMatch) {
      language = codeMatch[1];
      code = codeMatch[2];
    }
  }

  return (
    <main className="dashboard-container">
      <header className="dashboard-header glass-panel">
        <div className="logo">
          <span className="text-gradient">NLAAS</span>
          <span className="subtitle">AI to AutoCAD Script</span>
        </div>
      </header>

      <div className="split-layout">
        <section className="left-panel">
          <ChatPanel 
            messages={messages} 
            input={input} 
            handleInputChange={handleInputChange} 
            handleSubmit={handleSubmit}
            isLoading={isLoading}
          />
        </section>

        <section className="right-panel">
          <CodeWorkspace code={code} language={language} isLoading={isLoading} />
        </section>
      </div>
    </main>
  );
}
