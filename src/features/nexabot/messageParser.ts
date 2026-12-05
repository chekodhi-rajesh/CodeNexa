export type MessageBlock =
  | { type: 'text'; content: string }
  | { type: 'code'; language: string; code: string };

/**
 * Split a markdown-formatted assistant message into plain text and fenced code blocks.
 */
export function parseMessageBlocks(content: string): MessageBlock[] {
  const blocks: MessageBlock[] = [];
  const fenceRegex = /```([a-zA-Z0-9_-]*)\r?\n([\s\S]*?)```/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = fenceRegex.exec(content)) !== null) {
    if (match.index > lastIndex) {
      const textChunk = content.slice(lastIndex, match.index).trim();
      if (textChunk) {
        blocks.push({ type: 'text', content: textChunk });
      }
    }

    blocks.push({
      type: 'code',
      language: (match[1] || 'python').toLowerCase(),
      code: match[2].replace(/\n$/, ''),
    });

    lastIndex = fenceRegex.lastIndex;
  }

  if (lastIndex < content.length) {
    const remaining = content.slice(lastIndex).trim();
    if (remaining) {
      blocks.push({ type: 'text', content: remaining });
    }
  }

  return blocks.length > 0 ? blocks : [{ type: 'text', content }];
}
