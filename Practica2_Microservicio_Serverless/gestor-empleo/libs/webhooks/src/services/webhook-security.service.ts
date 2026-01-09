import { Injectable } from '@nestjs/common';
import * as crypto from 'crypto';

@Injectable()
export class WebhookSecurityService {
  generateSignature(payload: unknown, secret: string): string {
    const payloadString = JSON.stringify(payload);
    const hmac = crypto
      .createHmac('sha256', secret)
      .update(payloadString)
      .digest('hex');

    return `sha256=${hmac}`;
  }

  generateTimestamp(): string {
    return Math.floor(Date.now() / 1000).toString();
  }

  timingSafeCompare(a: string, b: string): boolean {
    const left = new Uint8Array(Buffer.from(a));
    const right = new Uint8Array(Buffer.from(b));
    return crypto.timingSafeEqual(left, right);
  }
}
