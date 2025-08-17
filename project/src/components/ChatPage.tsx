import React, { useState, useEffect, useRef } from 'react';
import { gql, useMutation, useSubscription } from '@apollo/client';
import { useAuth } from '../hooks/useAuth';
import { Send, MessageCircle, LogOut, Bot, User } from 'lucide-react';
import { config } from '../config';

const INSERT_MESSAGE = gql`
  mutation InsertMessage($chat_id: uuid!, $role: String!, $content: String!) {
    insert_messages_one(object: {chat_id: $chat_id, role: $role, content: $content}) {
      id
      content
      role
      created_at
    }
  }
`;

const GET_MESSAGES = gql`
  subscription GetMessages($chat_id: uuid!) {
    messages(where: {chat_id: {_eq: $chat_id}}, order_by: {created_at: asc}) {
      id
      role
      content
      created_at
    }
  }
`;

interface Message {
  id: string;
  content: string;
  role: string;
  created_at: string;
}

interface ChatPageProps {
  chatId: string;
}

const ChatPage: React.FC<ChatPageProps> = ({ chatId }) => {
  const { user, signOut } = useAuth();
  const [newMessage, setNewMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  
  // Mutation for inserting messages
  const [insertMessage] = useMutation(INSERT_MESSAGE);

  // Initialize welcome message if no messages exist
  useEffect(() => {
    const initializeWelcomeMessage = async () => {
      try {
        // Insert welcome message
        await insertMessage({
          variables: {
            chat_id: chatId,
            role: "assistant",
            content: `Hello ${user?.displayName || 'there'}! I'm your AI assistant. How can I help you today?`
          }
        });
      } catch (error) {
        console.error('Error initializing welcome message:', error);
      }
    };

    if (chatId && chatId.trim() !== '') {
      initializeWelcomeMessage();
    }
  }, [chatId, insertMessage, user]);

  // Subscribe to messages for live updates
  const { data, loading } = useSubscription(GET_MESSAGES, {
    variables: { chat_id: chatId || '' },
    skip: !chatId || chatId.trim() === '',
  });

    // Scroll to bottom when messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [data?.messages]);

  const sendMessage = async () => {
    if (!newMessage.trim() || isTyping) return;

    const messageContent = newMessage.trim();
    setNewMessage('');
    setIsTyping(true);

    try {
      // Insert user message
      await insertMessage({
        variables: {
          chat_id: chatId,
          role: "user",
          content: messageContent
        }
      });

      // Call bot function
      const botResponse = await fetch(config.botFunctionUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ chatId, message: messageContent }),
      });

      if (botResponse.ok) {
        const botData = await botResponse.json();
        // Insert bot response into database
        await insertMessage({
          variables: {
            chat_id: chatId,
            role: "assistant",
            content: botData.reply
          }
        });
      } else {
        throw new Error('Bot function failed');
      }
    } catch (error) {
      console.error('Error sending message:', error);
      // Fallback: insert a simple bot response
      await insertMessage({
        variables: {
          chat_id: chatId,
          role: "assistant",
          content: `Sorry, I encountered an error. You said: "${messageContent}"`
        }
      });
    } finally {
      setIsTyping(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const formatTime = (timestamp: string) => {
    return new Date(timestamp).toLocaleTimeString([], { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };

  const messages = data?.messages || [];

  return (
    <div className="h-screen bg-gray-50 flex flex-col">
      {/* Header */}
      <header className="bg-gradient-to-r from-blue-600 to-indigo-600 shadow-lg">
        <div className="px-6 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center">
              <MessageCircle className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-semibold text-white">AI Chat Assistant</h1>
              <p className="text-blue-100 text-sm">Ask me anything!</p>
            </div>
          </div>
          
          <div className="flex items-center space-x-3">
            <div className="text-right">
              <p className="text-white font-medium">{user?.email}</p>
              <p className="text-blue-100 text-sm">Online</p>
            </div>
            <button
              onClick={signOut}
              className="p-2 bg-white/20 hover:bg-white/30 rounded-lg transition-colors"
              title="Sign Out"
            >
              <LogOut className="w-5 h-5 text-white" />
            </button>
          </div>
        </div>
      </header>

      {/* Chat Messages */}
      <div className="flex-1 overflow-y-auto p-6 space-y-4">
        {loading && (!chatId || chatId.trim() === '') && (
          <div className="text-center py-12">
            <div className="w-16 h-16 mx-auto mb-4 bg-blue-100 rounded-full flex items-center justify-center">
              <Bot className="w-8 h-8 text-blue-600" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">Loading chat...</h3>
            <p className="text-gray-500">Please wait while we fetch your messages.</p>
          </div>
        )}

        {(!data?.messages || data.messages.length === 0) && !loading && chatId && chatId.trim() !== '' && (
          <div className="text-center py-12">
            <div className="w-16 h-16 mx-auto mb-4 bg-blue-100 rounded-full flex items-center justify-center">
              <Bot className="w-8 h-8 text-blue-600" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">Welcome to AI Chat!</h3>
            <p className="text-gray-500">Start a conversation by typing a message below.</p>
          </div>
        )}

        {data?.messages && data.messages.map((message: Message) => (
          <div
            key={message.id}
            className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`flex items-end space-x-2 max-w-xs lg:max-w-md ${
                message.role === 'user' ? 'flex-row-reverse space-x-reverse' : 'flex-row'
              }`}
            >
              {/* Avatar */}
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                  message.role === 'user'
                    ? 'bg-blue-600'
                    : 'bg-gray-400'
                }`}
              >
                {message.role === 'user' ? (
                  <User className="w-4 h-4 text-white" />
                ) : (
                  <Bot className="w-4 h-4 text-white" />
                )}
              </div>

              {/* Message Bubble */}
              <div
                className={`rounded-2xl px-4 py-2 shadow-sm ${
                  message.role === 'user'
                    ? 'bg-blue-600 text-white rounded-br-sm'
                    : 'bg-white text-gray-900 border border-gray-200 rounded-bl-sm'
                }`}
              >
                <p className="text-sm leading-relaxed">{message.content}</p>
                <p
                  className={`text-xs mt-1 ${
                    message.role === 'user' ? 'text-blue-100' : 'text-gray-500'
                  }`}
                >
                  {formatTime(message.created_at)}
                </p>
              </div>
            </div>
          </div>
        ))}

        {/* Typing Indicator */}
        {isTyping && (
          <div className="flex justify-start">
            <div className="flex items-end space-x-2 max-w-xs lg:max-w-md">
              <div className="w-8 h-8 bg-gray-400 rounded-full flex items-center justify-center flex-shrink-0">
                <Bot className="w-4 h-4 text-white" />
              </div>
              <div className="bg-white border border-gray-200 rounded-2xl rounded-bl-sm px-4 py-2">
                <div className="flex space-x-1">
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                </div>
              </div>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="border-t border-gray-200 bg-white p-4">
        <div className="flex items-end space-x-3">
          <div className="flex-1">
            <textarea
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Type your message..."
              rows={1}
              className="w-full px-4 py-3 border border-gray-200 rounded-2xl focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none bg-gray-50 focus:bg-white transition-colors"
              disabled={isTyping}
              maxLength={500}
            />
          </div>
          <button
            onClick={sendMessage}
            disabled={!newMessage.trim() || isTyping}
            className="p-3 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-2xl transition-colors flex items-center justify-center"
          >
            <Send className="w-5 h-5" />
          </button>
        </div>
        
        <div className="flex items-center justify-between mt-2 px-1">
          <p className="text-xs text-gray-500">
            Press Enter to send, Shift+Enter for new line
          </p>
          <p className="text-xs text-gray-400">
            {newMessage.length}/500
          </p>
        </div>
      </div>
    </div>
  );
};

export default ChatPage;