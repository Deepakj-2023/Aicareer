import React, { useState, useRef, useEffect } from 'react';
import { Send, Bot, User, BookOpen, Lightbulb, Target } from 'lucide-react';
import Navigation from '../components/Navigation';
interface Message {
  id: number;
  text: string;
  isUser: boolean;
  timestamp: Date;
}

const TutorPage = () => {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 1,
      text: "Hi! I'm your AI Career Tutor. I'm here to help guide you through your career journey. I can assist with skill development, interview preparation, career planning, and answer questions about your chosen path. What would you like to explore today?",
      isUser: false,
      timestamp: new Date()
    }
  ]);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const quickActions = [
    {
      icon: BookOpen,
      title: "Skill Assessment",
      description: "Evaluate my current skills and identify gaps"
    },
    {
      icon: Lightbulb,
      title: "Learning Resources",
      description: "Recommend courses and materials for my path"
    },
    {
      icon: Target,
      title: "Career Roadmap",
      description: "Help me plan my next career steps"
    }
  ];

const handleSendMessage = async () => {
  if (!inputText.trim()) return;

  const userMessage: Message = {
    id: messages.length + 1,
    text: inputText,
    isUser: true,
    timestamp: new Date()
  };

  setMessages(prev => [...prev, userMessage]);
  setInputText('');
  setIsTyping(true);

  try {
    const res = await fetch('http://127.0.0.1:8000/tutor', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: userMessage.text })
    });

    const data = await res.json();

    const botMessage: Message = {
      id: messages.length + 2,
      text: data.reply,
      isUser: false,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, botMessage]);
  } catch (err) {
    console.error(err);
    const botMessage: Message = {
      id: messages.length + 2,
      text: "Oops! Something went wrong. Please try again.",
      isUser: false,
      timestamp: new Date()
    };
    setMessages(prev => [...prev, botMessage]);
  } finally {
    setIsTyping(false);
  }
};


  const handleQuickAction = (title: string) => {
    setInputText(`Tell me about: ${title}`);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  return (
    <div className="min-h-screen p-6">
      <Navigation/>
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center space-x-4 mb-6">
          <div className="p-3 bg-gradient-to-r from-blue-500 to-purple-600 rounded-xl">
            <Bot className="h-8 w-8 text-white" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-white">AI Career Tutor</h1>
            <p className="text-gray-300">Your personalized learning companion</p>
          </div>
        </div>

        <div className="bg-white/10 backdrop-blur-lg rounded-xl border border-white/20 flex flex-col h-[70vh]">
          {/* Messages Area */}
          <div className="flex-1 p-6 overflow-y-auto space-y-4">
            {messages.map((message) => (
              <div
                key={message.id}
                className={`flex ${message.isUser ? 'justify-end' : 'justify-start'}`}
              >
                <div className={`flex max-w-3xl ${message.isUser ? 'flex-row-reverse' : 'flex-row'} items-start space-x-3`}>
                  <div className={`p-2 rounded-lg ${
                    message.isUser 
                      ? 'bg-gradient-to-r from-blue-600 to-purple-600' 
                      : 'bg-gradient-to-r from-gray-600 to-gray-700'
                  }`}>
                    {message.isUser ? (
                      <User className="h-5 w-5 text-white" />
                    ) : (
                      <Bot className="h-5 w-5 text-white" />
                    )}
                  </div>
                  <div className={`p-4 rounded-xl ${
                    message.isUser
                      ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white'
                      : 'bg-white/10 text-gray-100 border border-white/20'
                  }`}>
                    <p className="text-sm leading-relaxed">{message.text}</p>
                    <p className="text-xs opacity-70 mt-2">
                      {message.timestamp.toLocaleTimeString()}
                    </p>
                  </div>
                </div>
              </div>
            ))}

            {isTyping && (
              <div className="flex justify-start">
                <div className="flex items-start space-x-3">
                  <div className="p-2 rounded-lg bg-gradient-to-r from-gray-600 to-gray-700">
                    <Bot className="h-5 w-5 text-white" />
                  </div>
                  <div className="bg-white/10 border border-white/20 p-4 rounded-xl">
                    <div className="flex space-x-1">
                      <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce"></div>
                      <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce" style={{animationDelay: '0.1s'}}></div>
                      <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce" style={{animationDelay: '0.2s'}}></div>
                    </div>
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Quick Actions */}
          <div className="border-t border-white/20 p-4">
            <p className="text-gray-300 text-sm mb-3">Quick Actions:</p>
            <div className="flex space-x-2 mb-4">
              {quickActions.map((action, index) => {
                const Icon = action.icon;
                return (
                  <button
                    key={index}
                    onClick={() => handleQuickAction(action.title)}
                    className="flex-1 bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg p-3 text-left transition-all duration-300"
                  >
                    <div className="flex items-center space-x-2 mb-1">
                      <Icon className="h-4 w-4 text-blue-400" />
                      <span className="text-white text-sm font-medium">{action.title}</span>
                    </div>
                    <p className="text-gray-400 text-xs">{action.description}</p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Input Area */}
          <div className="border-t border-white/20 p-4">
            <div className="flex space-x-4">
              <input
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Ask me about your career path, skills, or interview prep..."
                className="flex-1 bg-white/10 border border-white/20 rounded-lg px-4 py-3 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              <button
                onClick={handleSendMessage}
                disabled={!inputText.trim() || isTyping}
                className="bg-gradient-to-r from-blue-600 to-purple-600 text-white p-3 rounded-lg hover:shadow-lg transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Send className="h-5 w-5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TutorPage;