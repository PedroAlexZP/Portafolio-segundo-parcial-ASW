import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { randomUUID } from 'crypto';
import { ConfigService } from '@nestjs/config';
import { CreateServicioDto } from '../../../../../src/servicio/dto/create-servicio.dto';
import { UpdateServicioDto } from '../../../../../src/servicio/dto/update-servicio.dto';
import { ServicioEntity } from '../../domain/entities/servicio.entity';
import { WebhookPublisherService } from '@webhooks';

@Injectable()
export class ServicioCommandService {
  constructor(
    @InjectRepository(ServicioEntity)
    private readonly servicioRepository: Repository<ServicioEntity>,
    private readonly webhooks: WebhookPublisherService,
    private readonly configService: ConfigService,
  ) {}

  async create(dto: CreateServicioDto) {
    const entity = this.servicioRepository.create({
      nombre: dto.nombre,
      clienteId: dto.clienteId,
      trabajadorId: dto.trabajadorId ?? null,
      estadoServicio: dto.estadoServicio,
    });

    const saved = await this.servicioRepository.save(entity);

    await this.webhooks.publish({
      event: 'servicio.created',
      idempotencyKey: `servicio-${saved.id_servicio}-created`,
      timestamp: new Date().toISOString(),
      data: {
        id_servicio: saved.id_servicio,
        nombre: saved.nombre,
        clienteId: saved.clienteId,
        trabajadorId: saved.trabajadorId,
        estadoServicio: saved.estadoServicio,
      },
      metadata: this.buildMetadata(),
    });

    return saved;
  }

  async findAll() {
    return this.servicioRepository.find();
  }

  async findOne(id: string) {
    const entity = await this.servicioRepository.findOne({
      where: { id_servicio: id },
    });
    if (!entity) {
      throw new NotFoundException('Servicio no encontrado');
    }
    return entity;
  }

  async update(id: string, dto: UpdateServicioDto) {
    const entity = await this.findOne(id);
    const updated = this.servicioRepository.merge(entity, {
      ...dto,
      trabajadorId:
        dto.trabajadorId === undefined ? entity.trabajadorId : dto.trabajadorId,
    });

    const saved = await this.servicioRepository.save(updated);

    await this.webhooks.publish({
      event: 'servicio.updated',
      idempotencyKey: `servicio-${saved.id_servicio}-updated`,
      timestamp: new Date().toISOString(),
      data: {
        id_servicio: saved.id_servicio,
        nombre: saved.nombre,
        clienteId: saved.clienteId,
        trabajadorId: saved.trabajadorId,
        estadoServicio: saved.estadoServicio,
      },
      metadata: this.buildMetadata(),
    });

    return saved;
  }

  async remove(id: string) {
    const entity = await this.findOne(id);
    await this.servicioRepository.remove(entity);
    return { id_servicio: id };
  }

  async findByTrabajador(trabajadorId: string) {
    return this.servicioRepository.find({ where: { trabajadorId } });
  }

  private buildMetadata() {
    return {
      source: 'servicio-ms',
      environment:
        this.configService.get<string>('WEBHOOK_ENVIRONMENT') ?? 'development',
      correlationId: randomUUID(),
    };
  }
}
