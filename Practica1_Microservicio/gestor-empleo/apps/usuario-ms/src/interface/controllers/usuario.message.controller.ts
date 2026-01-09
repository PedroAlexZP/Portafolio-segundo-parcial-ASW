import { Controller, Logger } from '@nestjs/common';
import { Ctx, MessagePattern, Payload, RmqContext } from '@nestjs/microservices';
import { UsuarioPatterns } from '@contracts';
import { UsuarioCommandService } from '../../application/services/usuario-command.service';
import { RegisterDto } from '../../application/dto/register.dto';
import { LoginDto } from '../../application/dto/login.dto';

@Controller()
export class UsuarioMessageController {
  private readonly logger = new Logger(UsuarioMessageController.name);

  constructor(
    private readonly usuarioCommands: UsuarioCommandService,
  ) {}

  @MessagePattern(UsuarioPatterns.create)
  async create(
    @Payload() payload: RegisterDto,
    @Ctx() context: RmqContext,
  ) {
    return this.process(context, () => this.usuarioCommands.create(payload));
  }

  @MessagePattern(UsuarioPatterns.findByEmail)
  async findByEmail(
    @Payload() payload: { correo: string },
    @Ctx() context: RmqContext,
  ) {
    return this.process(context, () =>
      this.usuarioCommands.findByEmail(payload.correo),
    );
  }

  @MessagePattern(UsuarioPatterns.validateCredentials)
  async validate(
    @Payload() payload: LoginDto,
    @Ctx() context: RmqContext,
  ) {
    return this.process(context, () =>
      this.usuarioCommands.validateCredentials(payload),
    );
  }

  @MessagePattern(UsuarioPatterns.findById)
  async findById(
    @Payload() payload: { id: string },
    @Ctx() context: RmqContext,
  ) {
    return this.process(context, () =>
      this.usuarioCommands.findById(payload.id),
    );
  }

  private async process<T>(context: RmqContext, operation: () => Promise<T>) {
    const channel = context.getChannelRef();
    const originalMessage = context.getMessage();

    try {
      const result = await operation();
      channel.ack(originalMessage);
      return result;
    } catch (error) {
      const err = error as Error;
      this.logger.error(`Processing error: ${err.message}`, err.stack);
      channel.nack(originalMessage, false, false);
      throw error;
    }
  }
}
