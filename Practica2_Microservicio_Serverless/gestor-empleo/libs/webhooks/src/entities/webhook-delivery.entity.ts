import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { WebhookSubscriptionEntity } from './webhook-subscription.entity';
import { WebhookEventEntity } from './webhook-event.entity';

type DeliveryStatus = 'success' | 'failed' | 'pending';

@Entity({ name: 'webhook_deliveries' })
export class WebhookDeliveryEntity {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ name: 'subscription_id' })
  subscriptionId!: number;

  @ManyToOne(() => WebhookSubscriptionEntity)
  @JoinColumn({ name: 'subscription_id' })
  subscription!: WebhookSubscriptionEntity;

  @Column({ name: 'event_id' })
  eventId!: string;

  @ManyToOne(() => WebhookEventEntity, { eager: false })
  @JoinColumn({ name: 'event_id', referencedColumnName: 'eventId' })
  event!: WebhookEventEntity;

  @Column({ name: 'attempt_number' })
  attemptNumber!: number;

  @Column({ name: 'status_code', type: 'integer', nullable: true })
  statusCode?: number | null;

  @Column({ name: 'status', type: 'varchar', length: 20 })
  status!: DeliveryStatus;

  @Column({ name: 'error_message', type: 'text', nullable: true })
  errorMessage?: string | null;

  @CreateDateColumn({ name: 'delivered_at' })
  deliveredAt!: Date;

  @Column({ name: 'duration_ms', type: 'integer', nullable: true })
  durationMs?: number | null;
}
