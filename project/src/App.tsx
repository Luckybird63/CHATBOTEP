import React from "react";
import { BrowserRouter as Router, Routes, Route, useNavigate, useParams } from "react-router-dom";
import ChatPage from "./components/ChatPage";
import { gql, useMutation } from "@apollo/client";

// mutation to create a new chat
const CREATE_CHAT = gql`
  mutation CreateChat {
    insert_chats_one(object: {}) {
      id
    }
  }
`;

const HomePage: React.FC = () => {
  const navigate = useNavigate();
  const [createChat] = useMutation(CREATE_CHAT);

  const handleNewChat = async () => {
    try {
      const res = await createChat();
      const chatId = res.data.insert_chats_one.id;
      navigate(`/chat/${chatId}`);
    } catch (err) {
      console.error("Error creating chat:", err);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center h-screen bg-gray-50">
      <h1 className="text-2xl font-bold mb-6">Welcome to My Chatbot</h1>
      <button
        onClick={handleNewChat}
        className="px-6 py-3 bg-blue-500 text-white rounded-xl shadow hover:bg-blue-600"
      >
        ➕ New Chat
      </button>
    </div>
  );
};

const App: React.FC = () => {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/chat/:chatId" element={<ChatWrapper />} />
      </Routes>
    </Router>
  );
};

// wrapper to get chatId from URL
const ChatWrapper: React.FC = () => {
  const { chatId } = useParams<{ chatId: string }>();
  return <ChatPage chatId={chatId!} />;
};

export default App;
