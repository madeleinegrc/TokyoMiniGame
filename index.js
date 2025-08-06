const app = require("express")();
const bodyParser = require("body-parser");
const fetch = require("node-fetch");
const fs = require("fs");

const PORT = process.env.PORT || 3000;

globalThis.fetch = fetch;
globalThis.Headers = fetch.Headers;
globalThis.Request = fetch.Request;
globalThis.Response = fetch.Response;

app.use(bodyParser.json());

const {
  GoogleGenerativeAI,
  HarmCategory,
  HarmBlockThreshold
} = require("@google/generative-ai");

const apikey = process.env.API_KEY;
const genai = new GoogleGenerativeAI(apikey);

// ✅ Moved above run()
const generationConfig = {
  temperature: 0,
  topK: 64,
  topP: 0.95,
  responseMimeType: "text/plain"
};

// ✅ Now this sees generationConfig above it
async function run(prompt, history) {
  try {
    const model = genai.getGenerativeModel({
      model: "gemini-1.5-flash",
      systemInstruction: "Make every response as if it were coming from a CEO"
    });

    const chatsession = model.startChat({
      generationConfig,
      history,
    });

    const result = await chatsession.sendMessage(prompt);
    const text = await result.response.text();
    return { Response: true, Text: text };
  } catch (error) {
    console.error("Gemini API error:", error);
    return { Response: false };
  }
}

app.post("/", async (req, res) => {
  const prompt = req.body.prompt;
  const history = req.body.history;

  const response = await run(prompt, history);

  if (response.Response === true){
    res.status(200).json({ response: response.Text });
  } else {
    res.status(500).json("Server Error");
  }
});

app.listen(PORT, () => console.log("Working"));