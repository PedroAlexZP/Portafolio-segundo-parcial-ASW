import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
} from '@nestjs/common';
import { ServicioService } from './servicio.service';
import { CreateServicioDto } from './dto/create-servicio.dto';
import { UpdateServicioDto } from './dto/update-servicio.dto';

@Controller('servicio')
export class ServicioController {
  constructor(private readonly servicioService: ServicioService) {}

  @Post()
  create(@Body() createServicioDto: CreateServicioDto) {
    return this.servicioService.create(createServicioDto);
  }

  @Get()
  findAll() {
    return this.servicioService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.servicioService.findOne(id);
  }

  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() updateServicioDto: UpdateServicioDto,
  ) {
    return this.servicioService.update(id, updateServicioDto, (err, result) => {
      if (err) {
        throw err;
      }
      return result;
    });
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.servicioService.remove(id);
  }

  @Get('trabajador/:id')
  async getServiciosParaTrabajador(@Param('id') trabajadorId: string) {
    return this.servicioService.findByTrabajadorId(trabajadorId);
  }

}
