import { GoogleGenAI, Type, ThinkingLevel } from "@google/genai";

const getApiKey = () => {
  return process.env.GEMINI_API_KEY || localStorage.getItem("SYNAPSIS_GEMINI_API_KEY") || "";
};

export const hasApiKey = () => !!getApiKey();

export const setApiKey = (key: string) => {
  localStorage.setItem("SYNAPSIS_GEMINI_API_KEY", key);
};

const getAI = () => {
  const apiKey = getApiKey();
  if (!apiKey) throw new Error("Gemini API Key is missing.");
  return new GoogleGenAI({ apiKey });
};

const FAST_MODEL = "gemini-3.1-flash-lite-preview";

export interface GraphNode {
  name: string;
  description: string;
  isLeaf: boolean;
  children?: GraphNode[];
}

export interface NodeExplanation {
  title: string;
  definition: string;
  detail: string;
  keyFacts: string[];
  misconceptions: string[];
}

export const generateGraph = async (topic: string): Promise<GraphNode> => {
  const ai = getAI();
  const response = await ai.models.generateContent({
    model: FAST_MODEL,
    contents: `Generate a knowledge graph for the topic: "${topic}". Return a JSON object representing the root node and its first level of subtopics (5-8 nodes). 
    Use this schema: { "name": "string", "description": "one-line summary", "isLeaf": boolean, "children": [] }.
    Ensure the subtopics are logically distinct and cover the major areas of the topic.`,
    config: {
      thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING },
          description: { type: Type.STRING },
          isLeaf: { type: Type.BOOLEAN },
          children: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                name: { type: Type.STRING },
                description: { type: Type.STRING },
                isLeaf: { type: Type.BOOLEAN },
                children: { type: Type.ARRAY, items: { type: Type.OBJECT } }
              }
            }
          }
        },
        required: ["name", "description", "isLeaf", "children"]
      }
    }
  });

  if (!response.text) throw new Error("Empty response from AI");
  return JSON.parse(response.text);
};

export const expandNode = async (nodeName: string, context: string): Promise<GraphNode[]> => {
  const ai = getAI();
  const response = await ai.models.generateContent({
    model: FAST_MODEL,
    contents: `Expand the concept "${nodeName}" within the context of "${context}". Return a JSON array of 3-5 sub-concepts.
    Use this schema for each item: { "name": "string", "description": "one-line summary", "isLeaf": boolean, "children": [] }.
    If the concept is atomic/fundamental, return an empty array and set isLeaf to true for the parent.`,
    config: {
      thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            name: { type: Type.STRING },
            description: { type: Type.STRING },
            isLeaf: { type: Type.BOOLEAN },
            children: { type: Type.ARRAY, items: { type: Type.OBJECT } }
          },
          required: ["name", "description", "isLeaf"]
        }
      }
    }
  });

  if (!response.text) return [];
  return JSON.parse(response.text);
};

export const getExplanation = async (nodeName: string, depth: string): Promise<NodeExplanation> => {
  const ai = getAI();
  const response = await ai.models.generateContent({
    model: FAST_MODEL,
    contents: `Provide a detailed explanation for the concept "${nodeName}" at a "${depth}" level. 
    Return a JSON object with: title, definition (2-3 sentences), detail (3-4 paragraphs), keyFacts (bullet list), and misconceptions (list).`,
    config: {
      thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          definition: { type: Type.STRING },
          detail: { type: Type.STRING },
          keyFacts: { type: Type.ARRAY, items: { type: Type.STRING } },
          misconceptions: { type: Type.ARRAY, items: { type: Type.STRING } }
        },
        required: ["title", "definition", "detail", "keyFacts", "misconceptions"]
      }
    }
  });

  if (!response.text) throw new Error("Empty response from AI");
  return JSON.parse(response.text);
};

export const getFollowUpQuestions = async (nodeName: string, context: string): Promise<string[]> => {
  const ai = getAI();
  const response = await ai.models.generateContent({
    model: FAST_MODEL,
    contents: `Generate 4 context-aware follow-up questions for the concept "${nodeName}" in the context of "${context}". Return a JSON array of strings.`,
    config: {
      thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: { type: Type.STRING }
      }
    }
  });

  if (!response.text) return [];
  return JSON.parse(response.text);
};

export const getChatResponse = async (message: string, nodeName: string, history: { role: string, parts: { text: string }[] }[]) => {
  const ai = getAI();
  const chat = ai.chats.create({
    model: FAST_MODEL,
    config: {
      systemInstruction: `You are Synapsis AI, an expert tutor. You are currently discussing the concept "${nodeName}". Provide clear, concise, and helpful responses. Use markdown for formatting.`,
    },
  });

  const response = await chat.sendMessage({ message });
  return response.text || "I'm sorry, I couldn't generate a response.";
};

export const getCourseDescription = async (courseTitle: string): Promise<string> => {
  const ai = getAI();
  const response = await ai.models.generateContent({
    model: FAST_MODEL,
    contents: `Generate a compelling one-paragraph description for a course titled "${courseTitle}".`,
  });
  return response.text || "";
};

export const getLearningPath = async (topic: string, nodes: string[]): Promise<string[]> => {
  const ai = getAI();
  const response = await ai.models.generateContent({
    model: FAST_MODEL,
    contents: `Given the topic "${topic}" and the following sub-concepts: ${nodes.join(", ")}, return a JSON array of these concepts in the most logical order to study them sequentially.`,
    config: {
      thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: { type: Type.STRING }
      }
    }
  });

  if (!response.text) return [];
  return JSON.parse(response.text);
};
