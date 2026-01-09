export interface PublishWebhookDto {
  event: string;
  idempotencyKey: string;
  timestamp: string;
  data: Record<string, unknown>;
  metadata: {
    source: string;
    environment: string;
    correlationId: string;
  };
}
