import type { VercelRequest, VercelResponse } from "@vercel/node";

export default async (req: VercelRequest, res: VercelResponse) => {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { chatId, message } = req.body;

    if (!chatId || !message) {
      return res.status(400).json({ error: 'Missing chatId or message' });
    }

    // Simple AI bot logic - you can replace this with more sophisticated AI
    let reply = '';
    
    if (message.toLowerCase().includes('hello') || message.toLowerCase().includes('hi')) {
      reply = 'Hello! How can I help you today?';
    } else if (message.toLowerCase().includes('how are you')) {
      reply = 'I\'m doing well, thank you for asking! How about you?';
    } else if (message.toLowerCase().includes('weather')) {
      reply = 'I can\'t check the weather, but I hope it\'s nice where you are!';
    } else if (message.toLowerCase().includes('help')) {
      reply = 'I\'m here to help! You can ask me questions or just chat with me.';
    } else if (message.toLowerCase().includes('bye') || message.toLowerCase().includes('goodbye')) {
      reply = 'Goodbye! It was nice chatting with you.';
    } else {
      // Default response - echo with some intelligence
      reply = `That's interesting! You said: "${message}". Can you tell me more about that?`;
    }

    // In a real implementation, you would insert this response into your database
    // For now, we'll just return the reply
    res.status(200).json({ 
      success: true,
      reply,
      chatId,
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('Bot function error:', error);
    res.status(500).json({ 
      error: 'Internal server error',
      message: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};
