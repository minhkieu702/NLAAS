import { useState, useEffect } from 'react';
import { Copy, Check, Terminal } from 'lucide-react';
import './CodeWorkspace.css';

// Hàm regex đơn giản để highlight AutoLISP và C# cơ bản
const highlightCode = (code, language) => {
  if (!code) return '';
  
  let highlighted = code
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

  if (language === 'lisp') {
    // Highlight Lisp keywords
    highlighted = highlighted.replace(/\b(defun|setq|while|command|princ|if|progn|cond)\b/g, '<span class="kw-function">$1</span>');
    // Highlight strings
    highlighted = highlighted.replace(/(".*?")/g, '<span class="kw-string">$1</span>');
    // Highlight numbers
    highlighted = highlighted.replace(/\b(\d+(\.\d+)?)\b/g, '<span class="kw-number">$1</span>');
    // Highlight comments
    highlighted = highlighted.replace(/(;;.*)/g, '<span class="kw-comment">$1</span>');
  } else {
    // Highlight C# basics
    highlighted = highlighted.replace(/\b(public|private|void|string|int|using|class|namespace|new|var)\b/g, '<span class="kw-keyword">$1</span>');
    highlighted = highlighted.replace(/(".*?")/g, '<span class="kw-string">$1</span>');
    highlighted = highlighted.replace(/\b(\d+(\.\d+)?)\b/g, '<span class="kw-number">$1</span>');
    highlighted = highlighted.replace(/(\/\/.*)/g, '<span class="kw-comment">$1</span>');
  }

  return highlighted;
};

export default function CodeWorkspace({ code, language, isLoading }) {
  const [copied, setCopied] = useState(false);
  const [displayCode, setDisplayCode] = useState('');

  // Hiệu ứng "gõ chữ" đơn giản cho code
  useEffect(() => {
    if (!code) {
      setDisplayCode('');
      return;
    }
    setDisplayCode(code);
    // Có thể implement typing effect ở đây nếu muốn cầu kỳ hơn
  }, [code]);

  const handleCopy = () => {
    if (!code) return;
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="code-workspace glass-panel">
      <div className="code-header">
        <div className="tabs">
          <div className="tab active">
            <Terminal size={14} />
            {language === 'lisp' ? 'AutoLISP' : 'C# (.NET)'}
          </div>
        </div>
        
        <button 
          className={`copy-btn ${copied ? 'copied' : ''}`}
          onClick={handleCopy}
          disabled={!code || isLoading}
        >
          {copied ? <Check size={14} /> : <Copy size={14} />}
          <span>{copied ? 'Copied!' : 'Copy Code'}</span>
        </button>
      </div>
      
      <div className="code-content font-mono">
        {!code && !isLoading ? (
          <div className="empty-state text-secondary">
            Mã nguồn sẽ xuất hiện tại đây sau khi AI xử lý...
          </div>
        ) : (
          <pre>
            <code dangerouslySetInnerHTML={{ __html: highlightCode(displayCode, language) }} />
          </pre>
        )}
      </div>
    </div>
  );
}
