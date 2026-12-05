'use client';

import { useState, useRef, useEffect } from 'react';
import { personalInfo } from '@/data/personal';
import { askPortfolio } from '@/utils/portfolioSearch';

export default function FloatingChatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [showTooltip, setShowTooltip] = useState(false);
  const [inputVal, setInputVal] = useState('');
  const [messages, setMessages] = useState([
    {
      sender: 'bot',
      text: "Hello there! 👋 I'm Bilal's portfolio assistant. Ask me anything about his projects, experience, skills, education, awards or how to reach him."
    }
  ]);
  const [isTyping, setIsTyping] = useState(false);

  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);
  const lastCard = useRef(null); // lets "what stack does it use?" refer to the previous answer

  useEffect(() => {
    const timer = setTimeout(() => {
      setShowTooltip(true);
    }, 2500);
    return () => clearTimeout(timer);
  }, []);

  // the "Ask Me" button in the navbar opens the chat from any page
  useEffect(() => {
    const open = () => {
      setIsOpen(true);
      setShowTooltip(false);
      setTimeout(() => inputRef.current?.focus(), 350);
    };
    window.addEventListener('chat:open', open);
    return () => window.removeEventListener('chat:open', open);
  }, []);

  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollTop = messagesEndRef.current.scrollHeight;
    }
  }, [messages, isTyping]);

  const handleSend = (textToSend) => {
    const query = (textToSend || inputVal).trim();
    if (!query || isTyping) return;

    setMessages((prev) => [...prev, { sender: 'user', text: query }]);
    setInputVal('');
    setIsTyping(true);

    // answered in the browser from data/*.js (utils/portfolioSearch): free, instant, never made up
    const { text, cardId } = askPortfolio(query, lastCard.current);
    lastCard.current = cardId;
    setTimeout(() => {
      setMessages((prev) => [...prev, { sender: 'bot', text }]);
      setIsTyping(false);
    }, 450);
  };

  const renderMarkdown = (text) => {
    if (!text) return '';
    let html = text
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');

    html = html.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
    html = html.replace(/\*(.*?)\*/g, '<em>$1</em>');
    html = html.replace(/\[([^\]]+)\]\(((?:https?:\/\/|mailto:|tel:|\/(?!\/))[^)\s]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer" style="color:var(--primary);text-decoration:underline;">$1</a>');
    html = html.replace(/\n/g, '<br>');
    return html;
  };

  return (
    <>
      {/* Chat Tooltip Popup */}
      {showTooltip && !isOpen && (
        <div
          className="chat-tooltip-popup active"
          id="chat-tooltip-popup"
          onClick={() => {
            setShowTooltip(false);
            setIsOpen(true);
          }}
        >
          <span className="chat-tooltip-avatar">
            <i className="fas fa-robot"></i>
          </span>
          <span>Ask me anything!</span>
          <div className="chat-tooltip-arrow"></div>
        </div>
      )}

      {/* Floating Chatbot Widget Button */}
      <button
        className="chat-widget-btn"
        id="chat-widget-btn"
        aria-label="Open Chat Assistant"
        onClick={() => {
          setIsOpen(!isOpen);
          setShowTooltip(false);
        }}
      >
        <i className={`fas ${isOpen ? 'fa-times' : 'fa-comment-dots'}`}></i>
      </button>

      {/* Floating Chatbot Container */}
      <div className={`chat-widget-container ${isOpen ? 'active' : ''}`} id="chat-widget-container">
        <div className="chat-widget-header">
          <div className="chat-header-info">
            <div className="chat-header-avatar">
              <img src={personalInfo.avatarUrl} alt="Bilal Assistant" />
            </div>
            <div className="chat-header-title">
              <h4>Bilal's AI Agent</h4>
              <div className="chat-header-status">
                <span className="chat-header-status-dot"></span>
                <span>Online & Ready</span>
              </div>
            </div>
          </div>
          <button
            className="chat-widget-close"
            id="chat-widget-close"
            aria-label="Close Chat"
            onClick={() => setIsOpen(false)}
          >
            <i className="fas fa-times"></i>
          </button>
        </div>

        <div className="chat-widget-messages" id="chat-widget-messages" ref={messagesEndRef}>
          {messages.map((msg, idx) => (
            <div
              key={idx}
              className={`chat-msg ${msg.sender}`}
              dangerouslySetInnerHTML={{ __html: renderMarkdown(msg.text) }}
            ></div>
          ))}
          {isTyping && (
            <div className="chat-msg bot typing-indicator-container">
              <div className="typing-indicator">
                <span className="typing-dot"></span>
                <span className="typing-dot"></span>
                <span className="typing-dot"></span>
              </div>
            </div>
          )}
        </div>

        <div className="chat-widget-chips">
          <span className="chat-chip" onClick={() => handleSend('Tell me about NeuroHire')}>
            NeuroHire Info
          </span>
          <span className="chat-chip" onClick={() => handleSend("What are Bilal's core skills?")}>
            Core Skills
          </span>
          <span className="chat-chip" onClick={() => handleSend('How do I contact Bilal?')}>
            Contact Info
          </span>
        </div>

        <div className="chat-widget-input-area">
          <input
            type="text"
            className="chat-widget-input"
            id="chat-widget-input"
            ref={inputRef}
            placeholder="Ask anything..."
            autoComplete="off"
            maxLength={1000}
            value={inputVal}
            onChange={(e) => setInputVal(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleSend();
            }}
          />
          <button
            className="chat-widget-send"
            id="chat-widget-send"
            aria-label="Send Message"
            onClick={() => handleSend()}
          >
            <i className="fas fa-paper-plane"></i>
          </button>
        </div>
      </div>
    </>
  );
}
