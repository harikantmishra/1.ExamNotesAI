const GEMINI_MODEL = process.env.GEMINI_MODEL || "gemini-2.5-flash";
const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent`;
export const generateGeminiResponse = async (prompt) => {
  try {
    const apiKey = process.env.GEMINI_API_KEY || process.env.API_KEY;

    if (!apiKey) {
      throw new Error("GEMINI_API_KEY or API_KEY is missing on the server");
    }

    const response = await fetch(
      `${geminiUrl}?key=${apiKey}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                {
                  text: prompt,
                },
              ],
            },
          ],
          generationConfig: {
            responseMimeType: "application/json",
          },
        }),
      }
    );

    if (!response.ok) {
      const err = await response.text();
      throw new Error(`Gemini API request failed: ${err}`);
    }

    const data = await response.json();
    const text = data.candidates?.[0]?.content?.parts
      ?.map((part) => part?.text || "")
      .join("")
      .trim();

    if (!text) {
      throw new Error("No text returned from Gemini");
    }

    const cleanText = text
      .replace(/```json/g, "")
      .replace(/```/g, "")
      .trim();

    try {
      return JSON.parse(cleanText);
    } catch (parseError) {
      const firstBrace = cleanText.indexOf("{");
      const lastBrace = cleanText.lastIndexOf("}");

      if (firstBrace !== -1 && lastBrace !== -1 && lastBrace > firstBrace) {
        const possibleJson = cleanText.slice(firstBrace, lastBrace + 1);

        try {
          return JSON.parse(possibleJson);
        } catch {
          // Fall through to the detailed parse error below.
        }
      }

      throw new Error(`Gemini returned invalid JSON: ${parseError.message}`);
    }
  } catch (error) {
    console.error("Gemini Fetch Error:", error.message);
    throw error;
  }
};
