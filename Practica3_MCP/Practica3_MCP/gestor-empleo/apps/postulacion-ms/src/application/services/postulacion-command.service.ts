import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreatePostulacionDto } from '../../../../../src/postulacion/dto/create-postulacion.dto';
import { UpdatePostulacionDto } from '../../../../../src/postulacion/dto/update-postulacion.dto';
import { PostulacionEntity } from '../../domain/entities/postulacion.entity';

@Injectable()
export class PostulacionCommandService {
  constructor(
    @InjectRepository(PostulacionEntity)
    private readonly postulacionRepository: Repository<PostulacionEntity>,
  ) {}

  async create(dto: CreatePostulacionDto) {
    const entity = this.postulacionRepository.create({
      estado_postulacion: dto.estado_postulacion,
      vacante_id: dto.vacante_id,
      usuario_id: dto.usuario_id,
    });

    const saved = await this.postulacionRepository.save(entity);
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
    const updated = this.postulacionRepository.merge(entity, {
      estado_postulacion:
        dto.estado_postulacion === undefined
          ? entity.estado_postulacion
          : dto.estado_postulacion,
      vacante_id: dto.vacante_id ?? entity.vacante_id,
      usuario_id: dto.usuario_id ?? entity.usuario_id,
    });

    return this.postulacionRepository.save(updated);
  }

  async remove(id: string) {
    const entity = await this.findOne(id);
    await this.postulacionRepository.remove(entity);
    return { id };
  }

}
