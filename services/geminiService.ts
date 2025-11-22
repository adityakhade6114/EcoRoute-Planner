import { GoogleGenAI } from "@google/genai";
import { RouteData } from "../types";

// Initialize Gemini Client
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateTripSummary = async (
  start: string, 
  end: string, 
  routeData: RouteData
): Promise<string> => {
  try {
    const prompt = `
      I am planning a road trip from ${start} to ${end}.
      Here are the details:
      - Total Distance: ${routeData.totalDistanceMiles.toFixed(1)} miles.
      - Total Fuel Cost: $${routeData.totalFuelCost.toFixed(2)}.
      - Number of Fuel Stops: ${routeData.stops.length}.
      - Vehicle Efficiency: 10 MPG.
      
      Please write a short, fun, and engaging summary of this trip (max 2 sentences). 
      Mention the cost and whether it's a long haul or a quick trip.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    return response.text || "Trip calculated successfully.";
  } catch (error) {
    console.error("Gemini summary generation failed", error);
    return "Trip calculated successfully. (AI summary unavailable)";
  }
};