import { IsInt, Min } from 'class-validator';

export class ReplayWebhookDto {
  @IsInt()
  @Min(1)
  deliveryId!: number;
}
