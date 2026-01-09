import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateNegociacionDto } from './dto/create-negociacion.dto';
import { UpdateNegociacionDto } from './dto/update-negociacion.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Negociacion } from './entities/negociacion.entity';

@Injectable()
export class NegociacionService {
  constructor(
    @InjectRepository(Negociacion)
    private readonly negociacionRepository: Repository<Negociacion>,
  ) {}

  async create(createNegociacionDto: CreateNegociacionDto) {
    const nuevaNegociacion =
      await this.negociacionRepository.save(createNegociacionDto);
    return nuevaNegociacion;
  }

  async findAll(): Promise<Negociacion[]> {
    return this.negociacionRepository
      .find()
      .then((negociaciones) => negociaciones)
      .catch((error: unknown) => {
        if (error instanceof Error) {
          throw new Error(
            'Error al obtener las negociaciones: ' + error.message,
          );
        }
        throw new Error('Error desconocido al obtener las negociaciones');
      });
  }

  async findOne(id: string) {
    const negociacion = await this.negociacionRepository.findOneBy({
      idNegociacion: id,
    });
    if (!negociacion) {
      throw new NotFoundException('No se encontró la negociación');
    }
    return negociacion;
  }

  async update(
    id: string,
    updateNegociacionDto: UpdateNegociacionDto,
  ): Promise<Negociacion> {
    const negociacionEncontrada = await this.negociacionRepository.findOneBy({
      idNegociacion: id,
    });

    if (!negociacionEncontrada) {
      throw new NotFoundException('Negociación no encontrada');
    }

    // Mezclar cambios
    const negociacionActualizada = Object.assign(
      negociacionEncontrada,
      updateNegociacionDto,
    );

    // Guardar cambios
    const negociacionGuardada = await this.negociacionRepository.save(
      negociacionActualizada,
    );

    return negociacionGuardada;
  }

  async remove(id: string) {
    const negociacion = await this.findOne(id);
    return await this.negociacionRepository.remove(negociacion);
  }
}
