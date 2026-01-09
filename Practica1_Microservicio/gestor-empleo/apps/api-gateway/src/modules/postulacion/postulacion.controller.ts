import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
} from '@nestjs/common';
import { CreatePostulacionDto } from '../../../../../src/postulacion/dto/create-postulacion.dto';
import { UpdatePostulacionDto } from '../../../../../src/postulacion/dto/update-postulacion.dto';
import { PostulacionGatewayService } from './postulacion.service';

@Controller('postulaciones')
export class PostulacionController {
  constructor(
    private readonly postulacionGateway: PostulacionGatewayService,
  ) {}

  @Post()
  create(@Body() dto: CreatePostulacionDto) {
    return this.postulacionGateway.create(dto);
  }

  @Get()
  findAll() {
    return this.postulacionGateway.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.postulacionGateway.findOne(id);
  }

  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() dto: UpdatePostulacionDto,
  ) {
    return this.postulacionGateway.update(id, dto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.postulacionGateway.remove(id);
  }
}
