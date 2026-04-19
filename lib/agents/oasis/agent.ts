import { BaseAgent, AgentContext, AgentResult } from "../types";

export class OasisAgent extends BaseAgent {
  constructor() {
    super("oasis", "OASIS");
  }

  async run(context: AgentContext): Promise<AgentResult> {
    // Simulate OASIS Social Simulation agent
    console.log(`[OASIS] Simulating social dynamics for: ${context.text}`);
    
    // Simulate delay
    await new Promise(r => setTimeout(r, 600));

    const agentCount = Math.floor(Math.random() * 500) + 500; // 500-1000
    const spreadScore = (0.5 + Math.random() * 0.45).toFixed(2); // 0.50 - 0.95
    
    let echoRisk = "düşük";
    if (parseFloat(spreadScore) > 0.85) echoRisk = "orta";
    if (parseFloat(spreadScore) > 0.92) echoRisk = "yüksek";

    return {
      source: "oasis",
      agId: this.id,
      text: `OASIS Simülasyon: Bu içerik ${agentCount} ajan arasında %${Math.round(parseFloat(spreadScore) * 100)} yayılım oranıyla viral patikaya girdi. Echo riski: ${echoRisk}.`,
      simCount: agentCount,
      spread: parseFloat(spreadScore),
      type: "sim",
      tags: ["simulation", "dynamics"]
    };
  }
}
