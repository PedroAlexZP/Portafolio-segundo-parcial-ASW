import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Postulacion } from './entities/postulacion.entity';
import { CreatePostulacionDto } from './dto/create-postulacion.dto';
import { UpdatePostulacionDto } from './dto/update-postulacion.dto';
import { Vacante } from '../vacante/entities/vacante.entity';
import { SocketGateway } from '../socket/socket.gateway';
import { ClientProxy } from '@nestjs/microservices';
import { UsuarioPatterns } from '@contracts';
import { lastValueFrom } from 'rxjs';

@Injectable()
export class PostulacionService {
  constructor(
    @InjectRepository(Postulacion)
    private readonly postulacionRepository: Repository<Postulacion>,
    @InjectRepository(Vacante)
    private readonly vacanteRepository: Repository<Vacante>,
    private readonly socketGateway: SocketGateway,
    @Inject('USUARIO_SERVICE')
    private readonly usuarioClient: ClientProxy,
  ) {}

/*   async create(dto: CreatePostulacionDto) {
    const vacante = await this.vacanteRepository.findOneBy({
      id_vacante: dto.vacante_id,
    });
    if (!vacante) throw new NotFoundException('Vacante no encontrada');

    const nueva = this.postulacionRepository.create({
      ...dto,
      vacante,
    });

    const guardar =  await this.postulacionRepository.save(nueva);

    await this.socketGateway.emitirEvento('NUEVA_POSTULACION', {
      id_postulacion: guardar.id_postulacion,
      usuario_nombre: guardar.usuario.nombre,
      usuario_correo: guardar.usuario.correo,
      vacante_descripcion: guardar.vacante.descripcion,
    });
    return guardar;
  } */

  async create(dto: CreatePostulacionDto) {
    const vacante = await this.vacanteRepository.findOneBy({
      id_vacante: dto.vacante_id,
    });
    if (!vacante) throw new NotFoundException('Vacante no encontrada');

    const usuario = await this.ensureUsuarioExists(dto.usuario_id);

    const nueva = this.postulacionRepository.create({
      ...dto,
      vacante,
    });

    const guardar = await this.postulacionRepository.save(nueva);

    await this.socketGateway.emitirEvento('NUEVA_POSTULACION', {
      id_postulacion: guardar.id_postulacion,
      usuario_nombre: usuario.nombre,
      usuario_correo: usuario.correo,
      vacante_descripcion: vacante.descripcion,
    });

    return guardar;
  }
  findAll(): Promise<Postulacion[]> {
    return this.postulacionRepository
      .find({ relations: ['vacante'] })
      .then((postulaciones) => postulaciones)
      .catch((error) => {
        throw new Error('Error al obtener las postulaciones: ' + error.message);
      });
  }

  async findOne(id: string) {
    const postulacion = await this.postulacionRepository.findOne({
      where: { id_postulacion: id },
      relations: ['vacante'],
    });
    if (!postulacion) throw new NotFoundException('Postulación no encontrada');
    return postulacion;
  }

  update(
    id: string,
    dto: UpdatePostulacionDto,
    callback: (err: any, result?: Postulacion) => void,
  ) {
    this.postulacionRepository
      .findOne({
        where: { id_postulacion: id },
        relations: ['vacante'],
      })
      .then((postulacionEncontrada) => {
        if (!postulacionEncontrada) {
          return callback(new NotFoundException('Postulación no encontrada'));
        }

        const postulacionActualizada = Object.assign(
          postulacionEncontrada,
          dto,
        );

        const saveEntity = async () => {
          if ((dto as any).usuario_id) {
            await this.ensureUsuarioExists((dto as any).usuario_id);
          }
          return this.postulacionRepository.save(postulacionActualizada);
        };

        saveEntity()
          .then((guardada) => callback(null, guardada))
          .catch((error) => callback(error));
      })
      .catch((error) => callback(error));
  }

  async remove(id: string) {
    const postulacion = await this.findOne(id);
    return await this.postulacionRepository.remove(postulacion);
  }

  private async ensureUsuarioExists(id: string) {
    try {
      return await lastValueFrom(
        this.usuarioClient.send(UsuarioPatterns.findById, { id }),
      );
    } catch (error) {
      throw new NotFoundException('Usuario no encontrado');
    }
  }
}
