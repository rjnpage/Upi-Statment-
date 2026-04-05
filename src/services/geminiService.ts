import { GoogleGenAI, Type } from "@google/genai";
import { Transaction } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export async function parseSmsToTransaction(smsText: string): Promise<Partial<Transaction>> {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Extract UPI transaction details from this SMS: "${smsText}". 
      Return JSON with: amount (number), merchant (string), type ('debit' | 'credit'), date (ISO string), category (string).
      If not a transaction, return null.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            amount: { type: Type.NUMBER },
            merchant: { type: Type.STRING },
            type: { type: Type.STRING, enum: ['debit', 'credit'] },
            date: { type: Type.STRING },
            category: { type: Type.STRING },
          },
          required: ["amount", "merchant", "type", "date", "category"]
        }
      }
    });

    const result = JSON.parse(response.text || "{}");
    return result;
  } catch (error) {
    console.error("Error parsing SMS:", error);
    return {};
  }
}

export async function parsePdfToTransactions(pdfBase64: string): Promise<Partial<Transaction>[]> {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: [
        {
          inlineData: {
            data: pdfBase64,
            mimeType: "application/pdf"
          }
        },
        {
          text: "Extract all UPI transactions from this bank statement. Return a JSON array of objects with: amount (number), merchant (string), type ('debit' | 'credit'), date (ISO string), category (string). Only include UPI transactions."
        }
      ],
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              amount: { type: Type.NUMBER },
              merchant: { type: Type.STRING },
              type: { type: Type.STRING, enum: ['debit', 'credit'] },
              date: { type: Type.STRING },
              category: { type: Type.STRING },
            },
            required: ["amount", "merchant", "type", "date", "category"]
          }
        }
      }
    });

    const result = JSON.parse(response.text || "[]");
    return result;
  } catch (error) {
    console.error("Error parsing PDF:", error);
    return [];
  }
}

export async function getFinancialInsights(transactions: Transaction[]): Promise<string> {
  try {
    const summary = transactions.map(t => `${t.date}: ${t.type} ${t.amount} at ${t.merchant} (${t.category})`).join('\n');
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Analyze these UPI transactions and provide 3-4 bullet points of financial advice, spending patterns, and saving tips for an Indian user.
      Transactions:
      ${summary}`,
    });
    return response.text || "No insights available yet.";
  } catch (error) {
    console.error("Error getting insights:", error);
    return "Failed to generate insights.";
  }
}
