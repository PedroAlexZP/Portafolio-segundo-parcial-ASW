import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { ClientProxy } from '@nestjs/microservices';
import { Repository } from 'typeorm';
import { lastValueFrom } from 'rxjs';
import { randomUUID } from 'crypto';
import { ConfigService } from '@nestjs/config';
import { CreatePostulacionDto } from '../../../../../src/postulacion/dto/create-postulacion.dto';
import { UpdatePostulacionDto } from '../../../../../src/postulacion/dto/update-postulacion.dto';
import { PostulacionEntity } from '../../domain/entities/postulacion.entity';
import { UsuarioPatterns } from '@contracts';
import { WebhookPublisherService } from '@webhooks';

@Injectable()
export class PostulacionCommandService {
  constructor(
    @InjectRepository(PostulacionEntity)
    private readonly postulacionRepository: Repository<PostulacionEntity>,
    @Inject('USUARIO_SERVICE')
    private readonly usuarioClient: ClientProxy,
    private readonly webhooks: WebhookPublisherService,
    private readonly configService: ConfigService,
  ) {}

  async create(dto: CreatePostulacionDto) {
    await this.ensureUsuarioExists(dto.usuario_id);

    const entity = this.postulacionRepository.create({
      estado_postulacion: dto.estado_postulacion,
      vacante_id: dto.vacante_id,
      usuario_id: dto.usuario_id,
    });

    const saved = await this.postulacionRepository.save(entity);

    await this.webhooks.publish({
      event: 'postulacion.created',
      idempotencyKey: `postulacion-${saved.id_postulacion}-created`,
      timestamp: new Date().toISOString(),
      data: {
        id_postulacion: saved.id_postulacion,
        vacante_id: saved.vacante_id,
        usuario_id: saved.usuario_id,
        estado_postulacion: saved.estado_postulacion,
      },
      metadata: this.buildMetadata(),
    });
    return saved;
  }

  async findAll() {
    return this.postulacionRepository.find();
  }

  async findOne(id: string) {
    const entity = await this.postulacionRepository.findOne({
      where: { id_postulacion: id },
    });
    if (!entity) {
      throw new NotFoundException('Postulación no encontrada');
    }
    return entity;
  }

  async update(id: string, dto: UpdatePostulacionDto) {
    const entity = await this.findOne(id);

    if (dto.usuario_id) {
      await this.ensureUsuarioExists(dto.usuario_id);
    }

    const updated = this.postulacionRepository.merge(entity, {
      estado_postulacion:
        dto.estado_postulacion === undefined
          ? entity.estado_postulacion
          : dto.estado_postulacion,
      vacante_id: dto.vacante_id ?? entity.vacante_id,
      usuario_id: dto.usuario_id ?? entity.usuario_id,
    });

    const saved = await this.postulacionRepository.save(updated);

    await this.webhooks.publish({
      event: 'postulacion.updated',
      idempotencyKey: `postulacion-${saved.id_postulacion}-updated`,
      timestamp: new Date().toISOString(),
      data: {
        id_postulacion: saved.id_postulacion,
        vacante_id: saved.vacante_id,
        usuario_id: saved.usuario_id,
        estado_postulacion: saved.estado_postulacion,
      },
      metadata: this.buildMetadata(),
    });

    return saved;
  }

  async remove(id: string) {
    const entity = await this.findOne(id);
    await this.postulacionRepository.remove(entity);
    return { id };
  }

  private async ensureUsuarioExists(usuarioId: string) {
    try {
      return await lastValueFrom(
        this.usuarioClient.send(UsuarioPatterns.findById, { id: usuarioId }),
      );
    } catch (error) {
      throw new NotFoundException('Usuario no encontrado');
    }
  }

  private buildMetadata() {
    return {
      source: 'postulacion-ms',
      environment:
        this.configService.get<string>('WEBHOOK_ENVIRONMENT') ?? 'development',
      correlationId: randomUUID(),
    };
  }
}
