const express = require("express");
const OpenAI = require("openai");
const path = require("path");

const app = express();
app.use(express.json({ limit: "1mb" }));
app.use(express.static(path.join(__dirname, "public")));

app.post("/api/chat", async (req, res) => {
  try {
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      return res.status(503).json({
        error: "لم يتم إعداد مفتاح الذكاء الاصطناعي بعد. أضف OPENAI_API_KEY في Secrets."
      });
    }

    const message = String(req.body.message || "").trim();
    if (!message) return res.status(400).json({ error: "اكتب رسالة أولاً." });
    if (message.length > 4000) {
      return res.status(400).json({ error: "الرسالة طويلة جداً. اختصرها قليلاً." });
    }

    const client = new OpenAI({ apiKey });
    const response = await client.responses.create({
      model: process.env.OPENAI_MODEL || "gpt-4.1-mini",
      instructions: "You are Chat Chat, a helpful, safe, concise assistant. Reply in the language used by the user. For Arabic, use clear Modern Standard Arabic.",
      input: message
    });

    res.json({ reply: response.output_text || "لم أتمكن من إنشاء إجابة." });
  } catch (error) {
    console.error("Chat API error:", error.message);
    res.status(500).json({
      error: "حدث خطأ أثناء الاتصال بالمساعد. تحقق من إعدادات API ثم حاول مجدداً."
    });
  }
});

const port = process.env.PORT || 3000;
app.listen(port, "0.0.0.0", () => {
  console.log(`Chat Chat is running on port ${port}`);
});