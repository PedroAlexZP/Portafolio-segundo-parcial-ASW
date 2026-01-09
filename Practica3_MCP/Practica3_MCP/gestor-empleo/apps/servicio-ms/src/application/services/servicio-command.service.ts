import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateServicioDto } from '../../../../../src/servicio/dto/create-servicio.dto';
import { UpdateServicioDto } from '../../../../../src/servicio/dto/update-servicio.dto';
import { ServicioEntity } from '../../domain/entities/servicio.entity';

@Injectable()
export class ServicioCommandService {
  constructor(
    @InjectRepository(ServicioEntity)
    private readonly servicioRepository: Repository<ServicioEntity>,
  ) {}

  async create(dto: CreateServicioDto) {
    const entity = this.servicioRepository.create({
      nombre: dto.nombre,
      clienteId: dto.clienteId,
      trabajadorId: dto.trabajadorId ?? null,
      estadoServicio: dto.estadoServicio,
    });

    return this.servicioRepository.save(entity);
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

    return this.servicioRepository.save(updated);
  }

  async remove(id: string) {
    const entity = await this.findOne(id);
    await this.servicioRepository.remove(entity);
    return { id_servicio: id };
  }

  async findByTrabajador(trabajadorId: string) {
    return this.servicioRepository.find({ where: { trabajadorId } });
  }
}
