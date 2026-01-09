import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
} from '@nestjs/common';
import { CreateServicioDto } from '../../../../../src/servicio/dto/create-servicio.dto';
import { UpdateServicioDto } from '../../../../../src/servicio/dto/update-servicio.dto';
import { ServicioGatewayService } from './servicio.service';

@Controller('servicios')
export class ServicioController {
  constructor(private readonly servicioGateway: ServicioGatewayService) {}

  @Post()
  create(@Body() dto: CreateServicioDto) {
    console.log('[Gateway] creando servicio', dto);
    return this.servicioGateway.create(dto);
  }

  @Get()
  findAll() {
    return this.servicioGateway.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.servicioGateway.findOne(id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdateServicioDto) {
    return this.servicioGateway.update(id, dto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.servicioGateway.remove(id);
  }

  @Get('trabajador/:trabajadorId')
  findByTrabajador(@Param('trabajadorId') trabajadorId: string) {
    return this.servicioGateway.findByTrabajador(trabajadorId);
  }
}
