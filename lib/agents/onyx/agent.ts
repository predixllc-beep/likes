import { BaseAgent, AgentContext, AgentResult } from "../types";

export class OnyxAgent extends BaseAgent {
  constructor() {
    super("onyx", "ONYX");
  }

  async run(context: AgentContext): Promise<AgentResult> {
    // Simulate ONYX Knowledge RAG agent
    console.log(`[ONYX] RAG retrieval for context: ${context.text}`);
    
    await new Promise(r => setTimeout(r, 700));

    const sourcesFound = Math.floor(Math.random() * 30) + 5; // 5-35
    const confidenceScore = Math.floor(Math.random() * 20) + 70; // 70-90

    // Extract a fake topic from the text (just a generic phrase for real effect)
    const words = context.text.split(" ");
    let topic = words.length > 3 ? words.slice(0, 3).join(" ") : "bu konu";
    if (topic.length > 20) topic = topic.substring(0, 20) + "...";

    return {
      source: "onyx",
      agId: this.id,
      text: `ONYX RAG: '${topic}' hakkında bilgi tabanında ${sourcesFound} ilgili kaynak bulundu. Kümülatif bağlantı skoru: %${confidenceScore}.`,
      sources: sourcesFound,
      confidence: confidenceScore,
      type: "rag",
      tags: ["knowledge", "retrieval"]
    };
  }
}
