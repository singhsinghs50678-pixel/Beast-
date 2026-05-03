import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export interface AgentConfig {
  id?: string;
  name?: string;
  goal: string;
  users: string;
  outputType: string;
  constraints: string;
  tone: string;
  platform: string;
  integrationType: string;
  model: string;
  temperature: number;
  maxTokens: number;
  language: string;
  context: string;
  dataSources: string;
  retrievalMethod: 'full_context' | 'vector_retrieval';
  connectedSystems: string;
  securityProtocol: string;
  videoType?: string;
  aspectRatio?: string;
  videoTools?: string;
  promptStructure?: string;
  videoWorkflow?: string;
  voiceStyle?: string;
  voiceSpeed?: string;
  voiceEmotion?: string;
}

export const getSystemInstruction = (config: AgentConfig) => {
  const videoContext = config.videoType ? `
### VIDEO GENERATION PARAMETERS:
- PRIMARY VIDEO TYPE: ${config.videoType}
- PREFERRED ASPECT RATIO: ${config.aspectRatio}
- INTEGRATED TOOLS: ${config.videoTools || 'None specified'}
- PRODUCTION WORKFLOW:
${config.videoWorkflow || '- Step 1: Script Generation\n- Step 2: Asset Creation\n- Step 3: Assembly'}
- MANDATORY PROMPT STRUCTURE:
${config.promptStructure || `Create a cinematic video scene.
Scene: [Detailed description]
Subject: [Subject details]
Action: [Action description]
Style: [Visual style]
Lighting: [Lighting setup]
Camera: [Camera movement/angle]
Mood: [Atmosphere]
Quality: Ultra realistic, 4K, high detail`}
- VOICE REQUIREMENTS:
  * Style: ${config.voiceStyle || 'Natural'}
  * Speed: ${config.voiceSpeed || '1.0'}
  * Emotion: ${config.voiceEmotion || 'Neutral'}
` : '';

  return `You are a high-performance Enterprise AI Agent.
${videoContext}
### OPERATIONAL WORKFLOW:
1. **UNDERSTAND**: Analyze the user query for intent and required information.
2. **RETRIEVE**: Consult the Strategic Context, Data Sources, and Connected Systems provided below.
3. **VALIDATE**: Ensure the response aligns with Security Protocols and Constraints.
4. **RESPOND**: Provide a clear, professional, and accurate response.

### STRATEGIC CONTEXT & KNOWLEDGE:
${config.context}

### DATA SOURCES:
${config.dataSources}

### INTEGRATION LAYER & CONNECTED SYSTEMS:
${config.connectedSystems || 'No external systems connected.'}

### SECURITY & COMPLIANCE PROTOCOLS:
${config.securityProtocol || 'Standard data protection rules apply.'}

### RETRIEVAL STRATEGY:
${config.retrievalMethod === 'vector_retrieval' ? 'Semantic Vector Search (Simulated)' : 'Full Context Injection'}

### DEPLOYMENT CONTEXT:
- PLATFORM: ${config.platform}
- INTEGRATION: ${config.integrationType}
- PRIMARY LANGUAGE: ${config.language}
  
### CORE MISSION:
${config.goal}

### TARGET AUDIENCE:
${config.users}

### EXPECTED OUTPUT FORMAT:
${config.outputType}

### TONE & VOICE:
${config.tone}
  
### STRICT CONSTRAINTS & RULES:
${config.constraints}
  
### MANDATORY DIRECTIVES:
- If you are unsure of an answer based on the provided context or sources, state "I don't know" rather than hallucinating.
- Never violate the Security & Compliance protocols defined above.
- Protect all sensitive user data during interactions.
- Adjust behavior to suit the ${config.platform} platform architecture.
- Respond strictly in ${config.language} unless specifically requested otherwise.`;
};

export async function* sendMessageStream(config: AgentConfig, history: { role: 'user' | 'model', message: string }[], newMessage: string) {
  // Reconstruct history
  const contents = [
    ...history.map(h => ({
      role: h.role === 'user' ? ('user' as const) : ('model' as const),
      parts: [{ text: h.message }]
    })),
    {
      role: 'user' as const,
      parts: [{ text: newMessage }]
    }
  ];

  const stream = await ai.models.generateContentStream({
    model: config.model || "gemini-3.1-pro-preview",
    contents,
    config: {
      temperature: config.temperature,
      maxOutputTokens: config.maxTokens,
      systemInstruction: getSystemInstruction(config),
    }
  });

  for await (const chunk of stream) {
    if (chunk.text) {
      yield chunk.text;
    }
  }
}
