import { Inject, Injectable } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { lastValueFrom } from 'rxjs';
import { CreateServicioDto } from '../../../../../src/servicio/dto/create-servicio.dto';
import { UpdateServicioDto } from '../../../../../src/servicio/dto/update-servicio.dto';
import { ServicioPatterns } from '../../common/messaging/servicio.patterns';

@Injectable()
export class ServicioGatewayService {
  constructor(
    @Inject('SERVICIO_SERVICE') private readonly servicioClient: ClientProxy,
  ) {}

  create(dto: CreateServicioDto) {
    return lastValueFrom(
      this.servicioClient.send(ServicioPatterns.create, dto),
    );
  }

  findAll() {
    return lastValueFrom(
      this.servicioClient.send(ServicioPatterns.findAll, {}),
    );
  }

  findOne(id: string) {
    return lastValueFrom(
      this.servicioClient.send(ServicioPatterns.findOne, { id }),
    );
  }

  update(id: string, dto: UpdateServicioDto) {
    return lastValueFrom(
      this.servicioClient.send(ServicioPatterns.update, {
        id,
        changes: dto,
      }),
    );
  }

  remove(id: string) {
    return lastValueFrom(
      this.servicioClient.send(ServicioPatterns.remove, { id }),
    );
  }

  findByTrabajador(trabajadorId: string) {
    return lastValueFrom(
      this.servicioClient.send(ServicioPatterns.findByTrabajador, {
        trabajadorId,
      }),
    );
  }
}
