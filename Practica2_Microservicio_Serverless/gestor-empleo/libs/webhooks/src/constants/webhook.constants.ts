export const WEBHOOK_DELIVERY_QUEUE = 'webhook-delivery';
export const WEBHOOK_DEAD_LETTER_QUEUE = 'webhook-dead-letter';
export const WEBHOOK_DELIVERY_JOB = 'webhook-delivery-job';
export const WEBHOOK_REPLAY_JOB = 'webhook-replay-job';
export const DEFAULT_WEBHOOK_VERSION = '1.0';
export const DEFAULT_BACKOFF_MS = [
  1_000,
  2_000,
  4_000,
  8_000,
  16_000,
];
