import { GoogleGenAI, Type } from "@google/genai";
import { AuditReport } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY as string });

export async function auditContract(code: string): Promise<AuditReport> {
  const prompt = `Perform a comprehensive security audit of the following Solidity smart contract. 
Find all vulnerabilities including Reentrancy, Overflow, Logic errors, Access Control issues, and Gas inefficiencies.
Refer to SWC Registry IDs where applicable.

Your response must be a valid JSON object matching this schema:
{
  "contractName": "string",
  "summary": "High-level summary of security posture",
  "score": number (0-100, where 100 is perfectly secure),
  "gasEfficiency": number (0-100),
  "securityPosture": "Excellent" | "Good" | "Fair" | "Poor" | "At Risk",
  "vulnerabilities": [
    {
      "id": "v-1",
      "title": "Vulnerability name",
      "severity": "Critical" | "High" | "Medium" | "Low" | "Optimization",
      "swcId": "SWC-XXX",
      "description": "Detailed explanation",
      "recommendation": "How to fix it",
      "lineRange": [startLine, endLine],
      "affectedCode": "Snippet of affected code"
    }
  ]
}

CONTRACT CODE:
${code}`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3.1-pro-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            contractName: { type: Type.STRING },
            summary: { type: Type.STRING },
            score: { type: Type.NUMBER },
            gasEfficiency: { type: Type.NUMBER },
            securityPosture: { type: Type.STRING },
            vulnerabilities: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  title: { type: Type.STRING },
                  severity: { type: Type.STRING },
                  swcId: { type: Type.STRING },
                  description: { type: Type.STRING },
                  recommendation: { type: Type.STRING },
                  lineRange: {
                    type: Type.ARRAY,
                    items: { type: Type.NUMBER }
                  },
                  affectedCode: { type: Type.STRING }
                }
              }
            }
          }
        }
      }
    });

    const result = JSON.parse(response.text || "{}");
    return {
      ...result,
      timestamp: new Date().toISOString(),
    };
  } catch (error) {
    console.error("Audit failed:", error);
    throw error;
  }
}
