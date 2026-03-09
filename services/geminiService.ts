
import { GoogleGenAI, GenerateContentResponse, Chat, Modality, Type } from "@google/genai";
import { KnowledgeBaseDocument, Machine, WorkOrder, FailurePrediction } from '../types';

// Ensure the API key is available from environment variables
if (!process.env.API_KEY) {
    // In a real app, you might want to handle this more gracefully.
    // For this project, we assume it's set.
    console.warn("API_KEY environment variable not set. Gemini API calls will fail.");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY! });

let chat: Chat | null = null;

/**
 * Searches the knowledge base or the web for an answer to a query.
 */
export const searchKnowledgeBase = async (
    query: string,
    documents: KnowledgeBaseDocument[],
    useWebSearch: boolean
): Promise<{ text: string; sources: any[] }> => {
    try {
        if (useWebSearch) {
            // Use Google Search grounding
            const response: GenerateContentResponse = await ai.models.generateContent({
                model: "gemini-3-flash-preview",
                contents: `Using the available information, answer the following question for a maintenance technician: "${query}"`,
                config: {
                    tools: [{ googleSearch: {} }],
                },
            });
            const text = response.text;
            const sources = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
            return { text, sources };

        } else {
            // RAG with provided documents
            const context = documents
                .map(doc => `Document: ${doc.title}\nContent: ${doc.content}`)
                .join('\n\n---\n\n');

            const prompt = `Based *only* on the following documents, answer the user's question. If the answer isn't in the documents, say so.
        
            Context:
            ${context}
            
            Question: ${query}`;

            const response: GenerateContentResponse = await ai.models.generateContent({
                model: 'gemini-3-flash-preview',
                contents: prompt,
            });
            const text = response.text;
            return { text, sources: [] }; // No external sources for RAG
        }
    } catch (error) {
        console.error("Error in searchKnowledgeBase:", error);
        throw new Error("Failed to get a response from the AI model.");
    }
};

/**
 * Sends a message to a persistent chat session and returns a streaming response.
 */
export const sendMessageToChat = async (message: string) => {
    try {
        if (!chat) {
            chat = ai.chats.create({
                model: 'gemini-3-flash-preview',
                config: {
                    systemInstruction: 'You are MaintPro AI, a helpful assistant for industrial maintenance. Be concise and helpful.',
                },
            });
        }
        const response = await chat.sendMessageStream({ message });
        return response;
    } catch (error) {
        console.error("Error in sendMessageToChat:", error);
        throw new Error("Failed to send message to the AI model.");
    }
};

/**
 * Generates step-by-step instructions for a maintenance task.
 */
export const generateTextInstructions = async (prompt: string, systemInstruction: string): Promise<string> => {
    try {
        const response = await ai.models.generateContent({
            model: 'gemini-3-pro-preview',
            contents: prompt,
            config: {
                systemInstruction: systemInstruction,
            },
        });
        return response.text;
    } catch (error) {
        console.error("Error generating text instructions:", error);
        throw new Error("Failed to generate instructions from the AI model.");
    }
};

/**
 * Summarizes a work order and suggests next steps.
 */
export const summarizeWorkOrder = async (workOrder: WorkOrder): Promise<string> => {
    const prompt = `Summarize the following work order and suggest 3 concrete next steps.
    - Title: ${workOrder.title}
    - Description: ${workOrder.description}
    - Status: ${workOrder.status}
    - Priority: ${workOrder.priority}
    - Type: ${workOrder.type}`;
    
    try {
        const response = await ai.models.generateContent({
            model: 'gemini-3-flash-preview',
            contents: prompt,
        });
        return response.text;
    } catch (error) {
        console.error("Error summarizing work order:", error);
        throw new Error("Failed to get a summary from the AI model.");
    }
};

/**
 * Predicts potential machine failure based on history.
 */
export const predictFailure = async (machine: Machine, workOrders: WorkOrder[]): Promise<FailurePrediction> => {
    const history = workOrders
        .map(wo => `- ${wo.creationDate.split('T')[0]}: ${wo.title} (Type: ${wo.type}, Priority: ${wo.priority})`)
        .join('\n');

    const prompt = `
        Analyze the following asset and its maintenance history to predict failure risk.
        
        Asset:
        - Name: ${machine.name}
        - Manufacturer: ${machine.manufacturer}
        - Current Status: ${machine.status}
        - Last Maintenance: ${machine.lastMaintenanceDate.split('T')[0]}
        
        Maintenance History (last ${workOrders.length} records):
        ${history || 'No recent work orders.'}
        
        Respond ONLY with a JSON object with three keys:
        1. "riskLevel": (string) "Low", "Medium", or "High"
        2. "justification": (string) A brief, one-sentence explanation for your risk assessment.
        3. "suggestedActions": (array of strings) 2-3 specific, actionable preventive maintenance tasks.
    `;
    
    try {
        const response = await ai.models.generateContent({
            model: 'gemini-3-pro-preview',
            contents: prompt,
        });
        const jsonString = response.text.match(/```json\n([\s\S]*?)\n```/)?.[1] || response.text;
        return JSON.parse(jsonString) as FailurePrediction;
    } catch (error) {
        console.error("Error predicting failure:", error);
        throw new Error("Failed to get a prediction from the AI model.");
    }
};


/**
 * Generates an image from a text prompt.
 */
export const generateImage = async (prompt: string): Promise<string> => {
    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash-image',
            contents: { parts: [{ text: prompt }] },
        });
        for (const part of response.candidates[0].content.parts) {
            if (part.inlineData) {
                const base64ImageBytes: string = part.inlineData.data;
                return `data:image/png;base64,${base64ImageBytes}`;
            }
        }
        throw new Error("No image was generated.");
    } catch (error) {
        console.error("Error generating image:", error);
        throw new Error("Failed to generate the image.");
    }
};


/**
 * Edits an image based on a prompt and the original image data.
 */
export const editImage = async (prompt: string, base64ImageData: string, mimeType: string): Promise<string> => {
    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash-image',
            contents: {
                parts: [
                    { inlineData: { data: base64ImageData, mimeType } },
                    { text: prompt },
                ],
            },
        });
        for (const part of response.candidates[0].content.parts) {
            if (part.inlineData) {
                const base64ImageBytes: string = part.inlineData.data;
                return `data:image/png;base64,${base64ImageBytes}`;
            }
        }
        throw new Error("No edited image was generated.");
    } catch (error) {
        console.error("Error editing image:", error);
        throw new Error("Failed to edit the image.");
    }
};


/**
 * Generates a video from a text prompt using the Veo model.
 */
export const generateVideo = async (prompt: string, aspectRatio: '16:9' | '9:16'): Promise<string> => {
    try {
        // Use a new instance to ensure the latest API key from the dialog is used.
        const videoAI = new GoogleGenAI({ apiKey: process.env.API_KEY! });
        
        let operation = await videoAI.models.generateVideos({
            model: 'veo-3.1-fast-generate-preview',
            prompt: prompt,
            config: {
                numberOfVideos: 1,
                resolution: '720p',
                aspectRatio: aspectRatio
            }
        });

        // Poll for completion
        while (!operation.done) {
            await new Promise(resolve => setTimeout(resolve, 10000));
            operation = await videoAI.operations.getVideosOperation({ operation: operation });
        }

        const downloadLink = operation.response?.generatedVideos?.[0]?.video?.uri;
        if (downloadLink) {
            const videoResponse = await fetch(`${downloadLink}&key=${process.env.API_KEY}`);
            if (!videoResponse.ok) {
                 if (videoResponse.status === 404) throw new Error("API_KEY_NOT_FOUND");
                 throw new Error(`Failed to download video: ${videoResponse.statusText}`);
            }
            const videoBlob = await videoResponse.blob();
            return URL.createObjectURL(videoBlob);
        } else {
            throw new Error("Video generation completed but no download link was provided.");
        }

    } catch (error) {
        console.error("Error generating video:", error);
        throw error; // Re-throw to be handled by the UI
    }
};

/**
 * Finds nearby places using Google Maps grounding.
 */
export const findNearbyPlaces = async (query: string, location: { latitude: number, longitude: number }): Promise<{ text: string; sources: any[] }> => {
     try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: `Find the following nearby: "${query}"`,
            config: {
                tools: [{ googleMaps: {} }],
                toolConfig: {
                    retrievalConfig: {
                        latLng: location
                    }
                }
            },
        });
        const text = response.text;
        const sources = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
        return { text, sources };
    } catch (error) {
        console.error("Error in findNearbyPlaces:", error);
        throw new Error("Failed to get location data from the AI model.");
    }
};
