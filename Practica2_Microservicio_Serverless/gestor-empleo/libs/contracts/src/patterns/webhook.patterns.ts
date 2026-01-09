export const WebhookPatterns = {
  replayFromDlq: 'webhooks.replay-from-dlq',
} as const;

export type WebhookPattern =
  (typeof WebhookPatterns)[keyof typeof WebhookPatterns];
