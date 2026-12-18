
import { createGoogleGenerativeAI } from "@ai-sdk/google";
import { env } from  "../env.ts";

const google = createGoogleGenerativeAI({
    apiKey: env.googleApiKey,
});

export const chatModel = google(env.chatModel);
export const embeddingModel = google.embedding(env.embeddingModel);

export const chatModelId = env.chatModel;

