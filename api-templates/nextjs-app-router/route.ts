import { askCodeNexaBot } from '@/features/nexabot/chatService.mjs';

/**
 * Next.js App Router drop-in API route.
 * Copy this file to:
 *   app/api/codenexa-chat/route.ts   (or src/app/api/codenexa-chat/route.ts)
 * Adjust the `@/features/nexabot/chatService.mjs` import if your tsconfig uses a different alias.
 */
export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      message?: string;
      history?: Array<{ role: 'user' | 'assistant'; content: string }>;
      currentDay?: number;
      currentTopic?: string;
      learnerName?: string;
    };

    const result = await askCodeNexaBot({
      message: body.message ?? '',
      history: body.history,
      currentDay: body.currentDay,
      currentTopic: body.currentTopic,
      learnerName: body.learnerName,
    });

    return Response.json(result, { status: 200 });
  } catch (err: unknown) {
    const status =
      typeof err === 'object' && err !== null && 'status' in err
        ? Number((err as { status?: number }).status) || 500
        : 500;
    const message =
      err instanceof Error ? err.message : 'Unable to reach NexaBot right now.';

    return Response.json({ error: message }, { status });
  }
}
