import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity({ name: 'processed_webhooks' })
export class ProcessedWebhookEntity {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ name: 'idempotency_key', unique: true })
  idempotencyKey!: string;

  @Column({ name: 'event_id', type: 'integer', nullable: true })
  eventId!: number | null;

  @Column({ name: 'processed_at', type: 'timestamp', default: () => 'NOW()' })
  processedAt!: Date;

  @Column({ name: 'expires_at', type: 'timestamp' })
  expiresAt!: Date;
}
