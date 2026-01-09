import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Res,
  Header,
} from '@nestjs/common';
import type { Response } from 'express';
import { ContratoService } from './contrato.service';
import { CreateContratoDto } from './dto/create-contrato.dto';
import { UpdateContratoDto } from './dto/update-contrato.dto';

@Controller('contrato')
export class ContratoController {
  constructor(private readonly contratoService: ContratoService) {}

  @Post()
  create(@Body() createContratoDto: CreateContratoDto) {
    return this.contratoService.create(createContratoDto);
  }

  @Post('pdf')
  @Header('Content-Type', 'application/pdf')
  async generatePDF(@Body() createContratoDto: CreateContratoDto, @Res() res: Response) {
    const pdfBuffer = await this.contratoService.generatePDF(createContratoDto);
    res.setHeader('Content-Disposition', 'attachment; filename=contrato.pdf');
    res.send(pdfBuffer);
  }

  @Get()
  findAll() {
    return this.contratoService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.contratoService.findOne(id);
  }

  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() updateContratoDto: UpdateContratoDto,
  ) {
    return new Promise((resolve, reject) => {
      this.contratoService.update(id, updateContratoDto, (err, result) => {
        if (err) {
          reject(err);
        } else {
          resolve(result);
        }
      });
    });
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.contratoService.remove(id);
  }
}
