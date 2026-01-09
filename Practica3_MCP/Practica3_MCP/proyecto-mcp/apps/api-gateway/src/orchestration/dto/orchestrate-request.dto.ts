import { IsOptional, IsString, MinLength } from 'class-validator';

export class OrchestrateRequestDto {
  @IsString()
  @MinLength(3)
  mensajeUsuario!: string;

  @IsOptional()
  @IsString()
  usuarioId?: string;

  @IsOptional()
  @IsString()
  contexto?: string;
}
