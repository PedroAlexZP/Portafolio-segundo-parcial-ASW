import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { McpClientService } from './mcp-client.service';

@Module({
  imports: [HttpModule],
  providers: [McpClientService],
  exports: [McpClientService],
})
export class McpClientModule {}
