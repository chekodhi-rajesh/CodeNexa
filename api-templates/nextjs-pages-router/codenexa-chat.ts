import { askCodeNexaBot } from '../../src/features/nexabot/chatService.mjs';

interface NextApiLikeRequest {
  method?: string;
  body?: {
    message?: string;
    history?: Array<{ role: 'user' | 'assistant'; content: string }>;
    currentDay?: number;
    currentTopic?: string;
    learnerName?: string;
  };
}

interface NextApiLikeResponse {
  status: (code: number) => { json: (data: unknown) => void };
}

/**
 * Next.js Pages Router drop-in API handler.
 * Copy this file to:
 *   pages/api/codenexa-chat.ts   (or src/pages/api/codenexa-chat.ts)
 * Update the import path below to point to your `features/nexabot/chatService.mjs`.
 */
export default async function handler(
  req: NextApiLikeRequest,
  res: NextApiLikeResponse
) {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  try {
    const body = req.body ?? {};
    const result = await askCodeNexaBot({
      message: body.message ?? '',
      history: body.history,
      currentDay: body.currentDay,
      currentTopic: body.currentTopic,
      learnerName: body.learnerName,
    });

    res.status(200).json(result);
  } catch (err: unknown) {
    const status =
      typeof err === 'object' && err !== null && 'status' in err
        ? Number((err as { status?: number }).status) || 500
        : 500;
    const message =
      err instanceof Error ? err.message : 'Unable to reach NexaBot right now.';

    res.status(status).json({ error: message });
  }
}
