"use server";

import { GoogleGenerativeAI } from "@google/generative-ai";
import { z } from "zod";

const genAI = new GoogleGenerativeAI(process.env.GOOGLE_API_KEY!);

const receiptDataSchema = z.object({
  amount: z.number(),
  date: z.string().pipe(z.coerce.date()),
  category: z.string(),
  description: z.string(),
});

export async function analyzeReceipt(imageBase64: string) {
  try {
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

    const prompt = `Analyze this receipt image and extract the following information in JSON format:
    {
      "amount": number (the total amount),
      "date": "YYYY-MM-DD" (the date on the receipt, use today's date if not found),
      "category": "string" (category like Shopping, Food, Travel, etc.),
      "description": "string" (brief description of the purchase)
    }
    
    Only respond with valid JSON, no other text.`;

    const response = await model.generateContent([
      {
        inlineData: {
          data: imageBase64,
          mimeType: "image/jpeg",
        },
      },
      prompt,
    ]);

    const text = response.response.text();
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error("No JSON found in response");
    }

    const parsed = JSON.parse(jsonMatch[0]);
    const validated = receiptDataSchema.parse(parsed);

    return validated;
  } catch (error) {
    console.error("Receipt analysis error:", error);
    throw new Error("Failed to analyze receipt");
  }
}

export async function generateFinancialInsights(
  userId: string,
  month: Date
) {
  try {
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

    // This would normally fetch transaction data from DB
    // For now, returning a template
    const prompt = `Generate a brief, actionable financial insight for a user based on their monthly spending patterns. 
    Keep it to 2-3 sentences and make it motivational.
    Focus on: spending trends, savings opportunities, or budget recommendations.`;

    const response = await model.generateContent(prompt);

    return response.response.text();
  } catch (error) {
    console.error("Insights generation error:", error);
    throw new Error("Failed to generate insights");
  }
}
