import { Body, Controller, Post } from '@nestjs/common';
import { OrchestrationService } from './orchestration.service';
import { OrchestrateRequestDto } from './dto/orchestrate-request.dto';

@Controller('orchestrations')
export class OrchestrationController {
  constructor(private readonly orchestrationService: OrchestrationService) {}

  @Post()
  orchestrate(@Body() dto: OrchestrateRequestDto) {
    return this.orchestrationService.orchestrate(dto);
  }
}
