import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
} from '@nestjs/common';
import { NegociacionService } from './negociacion.service';
import { CreateNegociacionDto } from './dto/create-negociacion.dto';
import { UpdateNegociacionDto } from './dto/update-negociacion.dto';

@Controller('negociacion')
export class NegociacionController {
  constructor(private readonly negociacionService: NegociacionService) {}

  @Post()
  create(@Body() createNegociacionDto: CreateNegociacionDto) {
    return this.negociacionService.create(createNegociacionDto);
  }

  @Get()
  findAll() {
    return this.negociacionService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.negociacionService.findOne(id);
  }

  @Patch(':id')
  async update(
    @Param('id') id: string,
    @Body() updateNegociacionDto: UpdateNegociacionDto,
  ) {
    return await this.negociacionService.update(id, updateNegociacionDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.negociacionService.remove(id);
  }
}
