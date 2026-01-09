import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { lastValueFrom } from 'rxjs';
import { CreatePostulacionDto } from '../../../../../src/postulacion/dto/create-postulacion.dto';
import { UpdatePostulacionDto } from '../../../../../src/postulacion/dto/update-postulacion.dto';
import { PostulacionPatterns } from '../../common/messaging/postulacion.patterns';
import { InjectRepository } from '@nestjs/typeorm';
import { Vacante } from '../../../../../src/vacante/entities/vacante.entity';
import { Repository } from 'typeorm';

@Injectable()
export class PostulacionGatewayService {
  constructor(
    @Inject('POSTULACION_SERVICE') private readonly postulacionClient: ClientProxy,
    @InjectRepository(Vacante)
    private readonly vacanteRepository: Repository<Vacante>,
  ) {}

  async create(payload: CreatePostulacionDto) {
    const vacante = await this.vacanteRepository.findOne({
      where: { id_vacante: payload.vacante_id },
    });

    if (!vacante) {
      throw new NotFoundException('La vacante indicada no existe');
    }

    return lastValueFrom(
      this.postulacionClient.send(PostulacionPatterns.create, payload),
    );
  }

  findAll() {
    return lastValueFrom(
      this.postulacionClient.send(PostulacionPatterns.findAll, {}),
    );
  }

  findOne(id: string) {
    return lastValueFrom(
      this.postulacionClient.send(PostulacionPatterns.findOne, { id }),
    );
  }

  update(id: string, payload: UpdatePostulacionDto) {
    return lastValueFrom(
      this.postulacionClient.send(PostulacionPatterns.update, {
        id,
        changes: payload,
      }),
    );
  }

  remove(id: string) {
    return lastValueFrom(
      this.postulacionClient.send(PostulacionPatterns.remove, { id }),
    );
  }
}
