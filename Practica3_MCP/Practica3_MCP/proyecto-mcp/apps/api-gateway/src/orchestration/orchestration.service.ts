import { Injectable } from '@nestjs/common';
import { GeminiService } from '../gemini/gemini.service';
import { OrchestrateRequestDto } from './dto/orchestrate-request.dto';

@Injectable()
export class OrchestrationService {
  constructor(private readonly geminiService: GeminiService) {}

  async orchestrate(dto: OrchestrateRequestDto) {
    const result = await this.geminiService.run({
      prompt: dto.mensajeUsuario,
      contexto: dto.contexto,
      usuarioId: dto.usuarioId,
    });

    return {
      respuesta: result.finalText,
      ejecuciones: result.toolExecutions,
      historial: result.history,
    };
  }
}
