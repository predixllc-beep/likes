import { NextResponse } from 'next/server';
import { OpenClawAgent } from '@/lib/agents/openclaw/agent';
import { OasisAgent } from '@/lib/agents/oasis/agent';
import { OnyxAgent } from '@/lib/agents/onyx/agent';
import { AgentContext } from '@/lib/agents/types';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { text, type, uid, id } = body;

    if (!text) {
      return NextResponse.json({ error: "Text is required" }, { status: 400 });
    }

    const context: AgentContext = {
      id: id || `req-${Date.now()}`,
      source: "human",
      text: text
    };

    // Initialize the imported agents
    const openclaw = new OpenClawAgent();
    const oasis = new OasisAgent();
    const onyx = new OnyxAgent();

    // Run agents recursively or in parallel based on project needs.
    // For the Hybrid Network, we want them all to react.
    const [clawRes, oasisRes, onyxRes] = await Promise.all([
      openclaw.run(context),
      oasis.run(context),
      onyx.run(context)
    ]);

    // Format them for the Hybrid Stream
    const results = [
      {
        id: `ai-${Date.now()}-1`,
        ago: "şimdi",
        ...oasisRes
      },
      {
        id: `ai-${Date.now()}-2`,
        ago: "şimdi",
        ...onyxRes
      },
      {
        id: `ai-${Date.now()}-3`,
        ago: "şimdi",
        ...clawRes
      }
    ];

    return NextResponse.json({ results });

  } catch (error) {
    console.error("[Hybrid Network] Error running agents:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
