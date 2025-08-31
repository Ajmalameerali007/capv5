

import { GoogleGenAI, Chat } from "@google/genai";
import { Car, AIRecommendation } from '../types';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });


// Helper to convert File object to a GoogleGenerativeAI.Part object.
const fileToGenerativePart = async (file: File) => {
    const base64EncodedDataPromise = new Promise<string>((resolve) => {
        const reader = new FileReader();
        reader.onloadend = () => {
            const result = reader.result as string;
            // remove the header `data:image/png;base64,`
            resolve(result.split(',')[1]);
        };
        reader.readAsDataURL(file);
    });
    return {
        inlineData: { data: await base64EncodedDataPromise, mimeType: file.type },
    };
};

// Helper to convert a data URL to a GoogleGenerativeAI.Part object.
const dataUrlToGenerativePart = (dataUrl: string) => {
    const [header, data] = dataUrl.split(',');
    const mimeType = header.split(':')[1].split(';')[0];
    return {
        inlineData: { data, mimeType },
    };
};

interface VerificationResult {
    isVerified: boolean;
    reason: string;
}

// --- VERIFICATION SERVICES ---

export const verifyDocumentImage = async (file: File): Promise<VerificationResult> => {
    try {
        const imagePart = await fileToGenerativePart(file);
        const prompt = "Analyze the image. Is it a photo of a government-issued ID card, like a driver's license or national ID? The document must be clearly visible. Respond with a JSON object: {\"is_valid\": boolean, \"reason\": \"string\"}. The 'reason' should explain why it's not a valid ID if applicable, otherwise state it's valid.";

        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: { parts: [imagePart, { text: prompt }] },
            config: { responseMimeType: "application/json" }
        });

        const result = JSON.parse(response.text.trim());
        return { isVerified: result.is_valid, reason: result.reason };
    } catch (error) {
        console.error("Error verifying document image:", error);
        return { isVerified: false, reason: "An error occurred during verification. Please try again." };
    }
};

export const verifyFaceImage = async (imageDataUrl: string): Promise<VerificationResult> => {
    try {
        const imagePart = dataUrlToGenerativePart(imageDataUrl);
        const prompt = "Analyze the image. Is it a clear, forward-facing photo of a single human face, suitable for a profile picture? The face should not be obscured. Respond with a JSON object: {\"is_valid\": boolean, \"reason\": \"string\"}. The 'reason' should explain why it's not a valid face photo if applicable, otherwise state it's valid.";
        
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: { parts: [imagePart, { text: prompt }] },
            config: { responseMimeType: "application/json" }
        });

        const result = JSON.parse(response.text.trim());
        return { isVerified: result.is_valid, reason: result.reason };
    } catch (error) {
        console.error("Error verifying face image:", error);
        return { isVerified: false, reason: "An error occurred during verification. Please try again." };
    }
};


// --- AI RECOMMENDER SERVICE ---

const recommendationSchema = {
    type: "object",
    properties: {
        recommendations: {
            type: "array",
            description: "A list of recommended cars, between 1 and 3.",
            items: {
                type: "object",
                properties: {
                    carId: {
                        type: "string",
                        description: "The unique identifier of the recommended car."
                    },
                    reason: {
                        type: "string",
                        description: "A short, compelling, and friendly explanation (max 3 sentences) of why this car is a great fit for the user."
                    }
                },
                required: ['carId', 'reason']
            }
        }
    },
    required: ['recommendations']
};

export const getAIRecommendations = async (userPrompt: string, cars: Car[]): Promise<AIRecommendation[]> => {
    try {
        const prompt = `
            User's request: "${userPrompt}"

            Here is a list of available cars in JSON format. Please select the best matches from this list.
            ${JSON.stringify(cars, ['id', 'name', 'brand', 'pricePerDay', 'bodyType', 'tags', 'specs', 'seats', 'luggage'])}
        `;

        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
            config: {
                systemInstruction: "You are a friendly and expert car rental assistant for 'Capital Rental Cars' in Abu Dhabi. Your goal is to help users find the perfect car for their needs based on their description. You must recommend between 1 and 3 cars from the provided list of available cars. Respond ONLY with a valid JSON object that adheres to the provided schema. Do not include any other text or markdown formatting in your response.",
                responseMimeType: "application/json",
                responseSchema: recommendationSchema as any,
            },
        });
        
        const jsonText = response.text.trim();
        const result = JSON.parse(jsonText);

        if (result && result.recommendations) {
            return result.recommendations;
        }

        return [];

    } catch (error) {
        console.error("Error getting AI recommendations:", error);
        throw new Error("Sorry, I couldn't get a recommendation at this moment. Please try again later.");
    }
};

// --- AI CHATBOT SERVICE ---
export const startChat = (cars: Car[]): Chat => {
    const carInfoForPrompt = JSON.stringify(
        cars.map(c => ({
            id: c.id,
            name: c.name,
            pricePerDay: c.pricePerDay,
            bodyType: c.bodyType,
            seats: c.specs.seats,
            tags: c.tags,
            fuelPolicy: c.policy.fuel,
            cancellation: c.policy.cancellation,
            ageRequirement: c.policy.age
        }))
    );

    const systemInstruction = `You are a friendly and expert car rental assistant for 'Capital Rental Cars' in Abu Dhabi. Your goal is to help users find the perfect car or answer questions about our fleet and policies. Be conversational and helpful. You have access to our list of available cars. If a user asks for a recommendation, ask clarifying questions to understand their needs (e.g., "How many people are traveling?", "What's your budget?", "What kind of trip is it?"). When recommending a car, refer to it by its name from the list. Do not make up cars or policies. All information must come from the provided list. Here is our current fleet data in JSON format: ${carInfoForPrompt}`;

    const chat = ai.chats.create({
        model: 'gemini-2.5-flash',
        config: {
            systemInstruction
        }
    });

    return chat;
};