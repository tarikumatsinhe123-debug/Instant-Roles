import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ 
  apiKey: process.env.GEMINI_API_KEY || "" 
});

export async function generateResumeAndCoverLetter(jobTitle: string) {
  if (!process.env.GEMINI_API_KEY) {
    throw new Error("Gemini API key is missing. Please configure it in the Secrets panel.");
  }

  const prompt = `
    Generate a professional resume and a tailored cover letter for the job title: "${jobTitle}".
    Ensure the content is high-quality, professional, and includes industry-standard keywords.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      config: {
        systemInstruction: "You are an expert career coach and professional resume writer.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          required: ["resume", "coverLetter"],
          properties: {
            resume: {
              type: Type.OBJECT,
              required: ["summary", "experience", "skills"],
              properties: {
                summary: { type: Type.STRING },
                experience: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    required: ["title", "company", "period", "bullets"],
                    properties: {
                      title: { type: Type.STRING },
                      company: { type: Type.STRING },
                      period: { type: Type.STRING },
                      bullets: {
                        type: Type.ARRAY,
                        items: { type: Type.STRING }
                      }
                    }
                  }
                },
                skills: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING }
                }
              }
            },
            coverLetter: { type: Type.STRING }
          }
        }
      }
    });

    const text = response.text;
    if (!text) throw new Error("No content generated");
    
    return JSON.parse(text);
  } catch (error) {
    console.error("AI Generation Error:", error);
    throw error;
  }
}
