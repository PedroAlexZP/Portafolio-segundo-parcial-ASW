import { Body, Controller, Headers, Post, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ReplayWebhookDto } from './dto/replay-webhook.dto';
import { WebhookAdminGatewayService } from './webhook.service';

@Controller('webhooks')
export class WebhookController {
  constructor(
    private readonly service: WebhookAdminGatewayService,
    private readonly configService: ConfigService,
  ) {}

  @Post('dlq/replay')
  async replay(
    @Headers('x-dlq-token') token: string | undefined,
    @Body() dto: ReplayWebhookDto,
  ) {
    const expectedToken = this.configService.get<string>('WEBHOOK_DLQ_TOKEN');
    if (!expectedToken || token !== expectedToken) {
      throw new UnauthorizedException('Invalid DLQ token');
    }

    return this.service.replayFromDlq(dto.deliveryId);
  }
}
