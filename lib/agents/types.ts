export interface AgentContext {
  id: string;
  source: string;
  text: string;
  history?: any[];
}

export interface AgentResult {
  source: string;
  agId?: string;
  text: string;
  confidence?: number;
  tags?: string[];
  [key: string]: any;
}

export class BaseAgent {
  name: string;
  id: string;

  constructor(id: string, name: string) {
    this.id = id;
    this.name = name;
  }

  async run(context: AgentContext): Promise<AgentResult> {
    throw new Error("Not implemented");
  }
}
