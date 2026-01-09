import { Controller } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { WebhookReplayService } from '../services/webhook-replay.service';
import { WebhookPatterns } from '@contracts';

@Controller()
export class WebhookReplayMessageController {
  constructor(private readonly replayService: WebhookReplayService) {}

  @MessagePattern(WebhookPatterns.replayFromDlq)
  async replay(@Payload() payload: { deliveryId: number }) {
    return this.replayService.replayDelivery(payload.deliveryId);
  }
}
