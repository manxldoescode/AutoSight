require("dotenv").config();
const openAI = require("openai");

const token = process.env.GROQ_TOKEN;
console.log(token);

const endpoint = "https://api.groq.com/openai/v1";

const openai = new openAI({
  baseURL: endpoint,
  apiKey: token,
});

module.exports = { openai };
