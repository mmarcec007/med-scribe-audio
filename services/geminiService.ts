import { GoogleGenAI, Type, Schema } from "@google/genai";
import { PatientData } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const medicationSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    name: { type: Type.STRING, description: "Name of the medication" },
    dosage: { type: Type.STRING, description: "Dosage amount (e.g., 50mg)" },
    frequency: { type: Type.STRING, description: "How often to take (e.g., twice daily)" },
    route: { type: Type.STRING, description: "Route of administration (e.g., oral, IV)" },
  },
  required: ["name", "dosage", "frequency"],
};

const patientDataSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    fullName: { type: Type.STRING, description: "Patient's full name" },
    dateOfBirth: { type: Type.STRING, description: "Patient's Date of Birth (YYYY-MM-DD or descriptive)" },
    transcription: { type: Type.STRING, description: "Full verbatim transcription of the audio" },
    medications: {
      type: Type.ARRAY,
      items: medicationSchema,
      description: "List of medications ordered",
    },
  },
  required: ["fullName", "dateOfBirth", "medications", "transcription"],
};

export const processAudioOrder = async (base64Audio: string, mimeType: string): Promise<PatientData> => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: mimeType,
              data: base64Audio,
            },
          },
          {
            text: "You are a medical scribe. Listen to this audio order carefully. Provide a verbatim transcription. Then, extract the patient's full name, date of birth, and a list of all medications ordered including dosage, frequency, and route. Return the data in valid JSON format matching the schema.",
          },
        ],
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: patientDataSchema,
      },
    });

    const text = response.text;
    if (!text) {
      throw new Error("No response from Gemini.");
    }
    
    return JSON.parse(text) as PatientData;
  } catch (error) {
    console.error("Error processing audio order:", error);
    throw error;
  }
};
