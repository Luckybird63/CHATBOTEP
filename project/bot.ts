import { Handler } from '@nhost/functions';

const handler: Handler = async (req, res) => {
  const { chatId, message } = req.body;

  // Very simple bot: echo
  const reply = `You said: ${message}`;

  // Insert bot reply into messages
  await fetch(process.env.NHOST_GRAPHQL_URL!, {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${process.env.NHOST_ADMIN_SECRET}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      query: `
        mutation AddBotMessage($chat_id: uuid!, $role: String!, $content: String!) {
          insert_messages_one(object: { chat_id: $chat_id, role: $role, content: $content }) {
            id
          }
        }
      `,
      variables: { chat_id: chatId, role: "assistant", content: reply },
    }),
  });

  res.json({ success: true });
};

export default handler;
