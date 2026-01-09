import { Controller, Logger } from '@nestjs/common';
import {
  Ctx,
  MessagePattern,
  Payload,
  RmqContext,
} from '@nestjs/microservices';
import { ServicioPatterns } from '@contracts';
import { CreateServicioDto } from '../../../../../src/servicio/dto/create-servicio.dto';
import { UpdateServicioDto } from '../../../../../src/servicio/dto/update-servicio.dto';
import { ServicioCommandService } from '../../application/services/servicio-command.service';

@Controller()
export class ServicioMessageController {
  private readonly logger = new Logger(ServicioMessageController.name);

  constructor(
    private readonly servicioCommands: ServicioCommandService,
  ) {}

  @MessagePattern(ServicioPatterns.create)
  async create(
    @Payload() payload: CreateServicioDto,
    @Ctx() context: RmqContext,
  ) {
    return this.process(context, () => this.servicioCommands.create(payload));
  }

  @MessagePattern(ServicioPatterns.findAll)
  async findAll(@Ctx() context: RmqContext) {
    return this.process(context, () => this.servicioCommands.findAll());
  }

  @MessagePattern(ServicioPatterns.findOne)
  async findOne(
    @Payload() { id }: { id: string },
    @Ctx() context: RmqContext,
  ) {
    return this.process(context, () => this.servicioCommands.findOne(id));
  }

  @MessagePattern(ServicioPatterns.update)
  async update(
    @Payload() payload: { id: string; changes: UpdateServicioDto },
    @Ctx() context: RmqContext,
  ) {
    return this.process(context, () =>
      this.servicioCommands.update(payload.id, payload.changes),
    );
  }

  @MessagePattern(ServicioPatterns.remove)
  async remove(
    @Payload() { id }: { id: string },
    @Ctx() context: RmqContext,
  ) {
    return this.process(context, () => this.servicioCommands.remove(id));
  }

  @MessagePattern(ServicioPatterns.findByTrabajador)
  async findByTrabajador(
    @Payload() { trabajadorId }: { trabajadorId: string },
    @Ctx() context: RmqContext,
  ) {
    return this.process(context, () =>
      this.servicioCommands.findByTrabajador(trabajadorId),
    );
  }

  private async process<T>(context: RmqContext, operation: () => Promise<T>) {
    const channel = context.getChannelRef();
    const originalMessage = context.getMessage();

    try {
      this.logger.debug(
        `Processing message ${originalMessage?.properties?.messageId ?? 'unknown'}`,
      );
      const result = await operation();
      channel.ack(originalMessage);
      this.logger.debug('Message processed and acked');
      return result;
    } catch (error) {
      const err = error as Error;
      this.logger.error(`Processing error: ${err.message}`, err.stack);
      channel.nack(originalMessage, false, false);
      throw error;
    }
  }
}
