import { GoogleGenAI, GenerateContentResponse } from "@google/genai";
import { UploadedFile } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateAnalysisStream = async function* (
  file1: UploadedFile | null,
  file2: UploadedFile | null,
  prompt: string
): AsyncGenerator<string, void, unknown> {
  
  if (!file1 && !file2) {
    throw new Error("At least one file must be uploaded.");
  }

  const parts: any[] = [];

  // System-like context injection via parts
  let contextPrompt = "You are DuoFile Analyst, an expert system designed to compare, verify, and calculate data from two provided files.\n";
  contextPrompt += "Analyze the files provided below and answer the user's request.\n";
  contextPrompt += "When performing calculations, be precise. When comparing, list differences clearly.\n";
  contextPrompt += "Output your response in clean Markdown formatting.\n\n";

  parts.push({ text: contextPrompt });

  // Process File 1
  if (file1 && file1.content) {
    parts.push({ text: `--- BEGIN FILE 1: ${file1.file.name} ---\n` });
    if (file1.type === 'image') {
       // Extract base64 from data URL
       const base64Data = file1.content.split(',')[1];
       parts.push({
         inlineData: {
           mimeType: file1.file.type,
           data: base64Data
         }
       });
    } else {
      parts.push({ text: file1.content });
    }
    parts.push({ text: `\n--- END FILE 1 ---\n` });
  }

  // Process File 2
  if (file2 && file2.content) {
    parts.push({ text: `--- BEGIN FILE 2: ${file2.file.name} ---\n` });
    if (file2.type === 'image') {
       const base64Data = file2.content.split(',')[1];
       parts.push({
         inlineData: {
           mimeType: file2.file.type,
           data: base64Data
         }
       });
    } else {
      parts.push({ text: file2.content });
    }
    parts.push({ text: `\n--- END FILE 2 ---\n` });
  }

  // Add User Prompt
  parts.push({ text: `\nUSER REQUEST: ${prompt}` });

  try {
    const responseStream = await ai.models.generateContentStream({
      model: 'gemini-2.5-flash',
      contents: {
        role: 'user',
        parts: parts
      }
    });

    for await (const chunk of responseStream) {
      const c = chunk as GenerateContentResponse;
      if (c.text) {
        yield c.text;
      }
    }
  } catch (error: any) {
    console.error("Gemini API Error:", error);
    throw new Error(error.message || "Failed to generate analysis.");
  }
};
