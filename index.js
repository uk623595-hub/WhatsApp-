import express from "express";
import axios from "axios";

const app = express();
app.use(express.json());

const WHATSAPP_TOKEN = process.env.WHATSAPP_TOKEN;
const OPENAI_API_KEY = process.env.OPENAI_API_KEY;
const PHONE_ID = process.env.PHONE_ID;

app.post("/webhook", async (req, res) => {
  const message = req.body.entry?.[0]?.changes?.[0]?.value?.messages?.[0];
  if (message?.text) {
    const userText = message.text.body;

    const reply = await axios.post(
      "https://api.openai.com/v1/chat/completions",
      {
        model: "gpt-4o-mini",
        messages: [{ role: "user", content: userText }],
      },
      { headers: { Authorization: `Bearer ${OPENAI_API_KEY}` } }
    );

    const botReply = reply.data.choices[0].message.content;

    await axios.post(
      `https://graph.facebook.com/v17.0/${PHONE_ID}/messages`,
      {
        messaging_product: "whatsapp",
        to: message.from,
        text: { body: botReply },
      },
      { headers: { Authorization: `Bearer ${WHATSAPP_TOKEN}` } }
    );
  }
  res.sendStatus(200);
});

app.get("/", (req, res) => {
  res.send("WhatsApp Bot Running!");
});

app.listen(3000, () => console.log("Server Running"));
