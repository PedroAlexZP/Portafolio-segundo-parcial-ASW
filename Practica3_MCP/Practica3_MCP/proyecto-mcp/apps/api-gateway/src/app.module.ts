import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { OrchestrationModule } from './orchestration/orchestration.module';
import { GeminiModule } from './gemini/gemini.module';
import { McpClientModule } from './mcp-client/mcp-client.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    McpClientModule,
    GeminiModule,
    OrchestrationModule,
  ],
})
export class AppModule {}
