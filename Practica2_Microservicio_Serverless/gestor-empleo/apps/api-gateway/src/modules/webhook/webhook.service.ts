import { Inject, Injectable } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { WebhookPatterns } from '@contracts';
import { lastValueFrom } from 'rxjs';

@Injectable()
export class WebhookAdminGatewayService {
  constructor(
    @Inject('WEBHOOK_ADMIN_CLIENT')
    private readonly client: ClientProxy,
  ) {}

  replayFromDlq(deliveryId: number) {
    return lastValueFrom(
      this.client.send(WebhookPatterns.replayFromDlq, { deliveryId }),
    );
  }
}
