import { Controller, Logger } from '@nestjs/common';
import {
  Ctx,
  MessagePattern,
  Payload,
  RmqContext,
} from '@nestjs/microservices';
import { PostulacionPatterns } from '@contracts';
import { CreatePostulacionDto } from '../../../../../src/postulacion/dto/create-postulacion.dto';
import { UpdatePostulacionDto } from '../../../../../src/postulacion/dto/update-postulacion.dto';
import { PostulacionCommandService } from '../../application/services/postulacion-command.service';

@Controller()
export class PostulacionMessageController {
  private readonly logger = new Logger(PostulacionMessageController.name);

  constructor(
    private readonly postulacionCommands: PostulacionCommandService,
  ) {}

  @MessagePattern(PostulacionPatterns.create)
  async create(
    @Payload() payload: CreatePostulacionDto,
    @Ctx() context: RmqContext,
  ) {
    return this.process(context, () => this.postulacionCommands.create(payload));
  }

  @MessagePattern(PostulacionPatterns.findAll)
  async findAll(@Ctx() context: RmqContext) {
    return this.process(context, () => this.postulacionCommands.findAll());
  }

  @MessagePattern(PostulacionPatterns.findOne)
  async findOne(
    @Payload() { id }: { id: string },
    @Ctx() context: RmqContext,
  ) {
    return this.process(context, () => this.postulacionCommands.findOne(id));
  }

  @MessagePattern(PostulacionPatterns.update)
  async update(
    @Payload() payload: { id: string; changes: UpdatePostulacionDto },
    @Ctx() context: RmqContext,
  ) {
    return this.process(context, () =>
      this.postulacionCommands.update(payload.id, payload.changes),
    );
  }

  @MessagePattern(PostulacionPatterns.remove)
  async remove(
    @Payload() { id }: { id: string },
    @Ctx() context: RmqContext,
  ) {
    return this.process(context, () => this.postulacionCommands.remove(id));
  }

  private async process<T>(context: RmqContext, op: () => Promise<T>) {
    const channel = context.getChannelRef();
    const originalMessage = context.getMessage();

    try {
      const result = await op();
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
