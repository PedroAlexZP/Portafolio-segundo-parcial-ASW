import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Vacante } from './entities/vacante.entity';
import { CreateVacanteDto } from './dto/create-vacante.dto';
import { UpdateVacanteDto } from './dto/update-vacante.dto';
import { CategoriaTrabajo } from '../categoria_trabajo/entities/categoria_trabajo.entity';
import { ClientProxy } from '@nestjs/microservices';
import { UsuarioPatterns } from '@contracts';
import { lastValueFrom } from 'rxjs';

@Injectable()
export class VacanteService {
  constructor(
    @InjectRepository(Vacante)
    private readonly vacanteRepository: Repository<Vacante>,
    @InjectRepository(CategoriaTrabajo)
    private readonly categoriaTrabajoRepository: Repository<CategoriaTrabajo>,
    @Inject('USUARIO_SERVICE')
    private readonly usuarioClient: ClientProxy,
  ) {}

  async create(dto: CreateVacanteDto) {
    await this.ensureUsuarioExists(dto.usuario_id);

    let categoria: CategoriaTrabajo | null = null;
    if (dto.categoria_id) {
      categoria = await this.categoriaTrabajoRepository.findOne({
        where: { id: String(dto.categoria_id) },
      });
      if (!categoria) throw new NotFoundException('Categoría no encontrada');
    }

    const nuevaVacante = this.vacanteRepository.create({
      descripcion: dto.descripcion,
      profesional: dto.profesional,
      usuario_id: dto.usuario_id,
      ...(categoria ? { categoria } : {}),
    });

    return await this.vacanteRepository.save(nuevaVacante);
  }

  async findAll(): Promise<Vacante[]> {
    return this.vacanteRepository
      .find({ relations: ['postulaciones'] })
      .then((vacantes) => vacantes)
      .catch((err) => {
        throw new Error('Error al obtener vacantes: ' + err.message);
      });
  }

  async findOne(id: string) {
    const vacante = await this.vacanteRepository.findOne({
      where: { id_vacante: id },
      relations: ['postulaciones'],
    });
    if (!vacante) throw new NotFoundException('Vacante no encontrada');
    return vacante;
  }

  async update(
    id: string,
    dto: UpdateVacanteDto,
    callback: (err: any, result?: Vacante) => void,
  ) {
    try {
      const vacanteEncontrada = await this.vacanteRepository.findOne({
        where: { id_vacante: id },
        relations: ['postulaciones'],
      });

      if (!vacanteEncontrada) {
        return callback(new NotFoundException('Vacante no encontrada'));
      }

      // mezclar cambios
      const vacanteActualizada = Object.assign(vacanteEncontrada, dto);

      if ((dto as any).usuario_id) {
        try {
          await this.ensureUsuarioExists((dto as any).usuario_id);
          vacanteActualizada.usuario_id = (dto as any).usuario_id;
        } catch (error) {
          return callback(error);
        }
      }

      // guardar la vacante actualizada
      const saved = await this.vacanteRepository.save(vacanteActualizada);
      callback(null, saved);
    } catch (err) {
      callback(err);
    }
  }

  async remove(id: string) {
    const vacante = await this.findOne(id);
    return await this.vacanteRepository.remove(vacante);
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
