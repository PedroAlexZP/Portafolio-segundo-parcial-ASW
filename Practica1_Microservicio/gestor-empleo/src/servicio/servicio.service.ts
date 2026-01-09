import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { CreateServicioDto } from './dto/create-servicio.dto';
import { UpdateServicioDto } from './dto/update-servicio.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Servicio } from './entities/servicio.entity';
import { ClientProxy } from '@nestjs/microservices';
import { UsuarioPatterns } from '@contracts';
import { lastValueFrom } from 'rxjs';

@Injectable()
export class ServicioService {
  constructor(
    @InjectRepository(Servicio)
    private readonly servicioRepository: Repository<Servicio>,
    @Inject('USUARIO_SERVICE')
    private readonly usuarioClient: ClientProxy,
  ) {}

  async create(createServicioDto: CreateServicioDto) {
    const { clienteId, trabajadorId, ...serviceData } = createServicioDto;

    await this.ensureUsuarioExists(clienteId);
    if (trabajadorId) await this.ensureUsuarioExists(trabajadorId);

    const nuevoServicio = this.servicioRepository.create({
      ...serviceData,
      cliente_id: clienteId,
      trabajador_id: trabajadorId ?? null,
    });

    return this.servicioRepository.save(nuevoServicio);
  }


  async findAll(): Promise<Servicio[]> {
    return this.servicioRepository
      .find()
      .then((servicios) => {
        return servicios;
      })
      .catch((error) => {
        throw new Error('Error al obtener los servicios: ' + error.message);
      });
  }

  async findOne(id: string) {
    const servicio = await this.servicioRepository.findOne({
      where: { id_servicio: id },
    });
    if (!servicio) {
      throw new NotFoundException('No se encontró el servicio');
    }
    return servicio;
  }

  // UPDATE con callback y Promises
  async update(
    id: string,
    updateServicioDto: UpdateServicioDto,
    callback: (err: any, result?: Servicio) => void,
  ) {
    this.servicioRepository
      .findOneBy({ id_servicio: id })
      .then((servicioEncontrado) => {
        if (!servicioEncontrado) {
          return callback(new NotFoundException('Servicio no encontrado'));
        }

        // Mezclar los cambios
        const servicioActualizado = Object.assign(
          servicioEncontrado,
          updateServicioDto,
        );

        const ensureUsuarios = async () => {
          if ((updateServicioDto as any).clienteId) {
            await this.ensureUsuarioExists((updateServicioDto as any).clienteId);
            servicioActualizado.cliente_id = (updateServicioDto as any).clienteId;
          }
          if ((updateServicioDto as any).trabajadorId) {
            await this.ensureUsuarioExists((updateServicioDto as any).trabajadorId);
            servicioActualizado.trabajador_id = (updateServicioDto as any).trabajadorId;
          }
          if ((updateServicioDto as any).trabajadorId === null) {
            servicioActualizado.trabajador_id = null;
          }
        };

        ensureUsuarios()
          .then(() =>
        // Guardar cambios
            this.servicioRepository
              .save(servicioActualizado)
              .then((servicioGuardado) => callback(null, servicioGuardado))
              .catch((error) => callback(error)),
          )
          .catch((error) => callback(error));
      })
      .catch((error) => callback(error));
  }

  async remove(id: string) {
    const servicio = await this.findOne(id);
    return await this.servicioRepository.remove(servicio);
  }

  async findByTrabajadorId(trabajadorId: string) {
    return this.servicioRepository.find({
      where: { trabajador_id: trabajadorId },
    });
  }

  private async ensureUsuarioExists(id: string) {
    try {
      await lastValueFrom(
        this.usuarioClient.send(UsuarioPatterns.findById, { id }),
      );
    } catch (error) {
      throw new NotFoundException('Usuario no encontrado');
    }
  }
}
