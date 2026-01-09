import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateContratoDto } from './dto/create-contrato.dto';
import { UpdateContratoDto } from './dto/update-contrato.dto';
import { Contrato } from './entities/contrato.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Postulacion } from '../postulacion/entities/postulacion.entity';
import * as puppeteer from 'puppeteer';

@Injectable()
export class ContratoService {
  constructor(
    @InjectRepository(Contrato)
    private readonly contratoRepo: Repository<Contrato>,
    @InjectRepository(Postulacion)
    private readonly postulacionRepo: Repository<Postulacion>,
  ) {}

  async create(createContratoDto: CreateContratoDto) {
    // Crear el contrato
    const nuevoContrato = await this.contratoRepo.save(createContratoDto);

    // Actualizar la postulación con el contratoIdContrato
    if (createContratoDto.postulacion_id) {
      await this.postulacionRepo.update(
        { id_postulacion: createContratoDto.postulacion_id },
        { contratoIdContrato: nuevoContrato.id_contrato },
      );
    }

    return nuevoContrato;
  }

  async generatePDF(createContratoDto: CreateContratoDto): Promise<Buffer> {
    
    const contrato = await this.contratoRepo.findOne({
      where: {postulacion: {id_postulacion: createContratoDto.postulacion_id}},
      relations: ['postulacion']
    });

    if(!contrato){
      throw new NotFoundException("No existe un contrato para esta postulación.")
    }

    // Obtener datos de la postulación con relaciones
    const postulacion = await this.postulacionRepo.findOne({
      where: { id_postulacion: createContratoDto.postulacion_id },
      relations: ['usuario', 'vacante'],
    });

    if (!postulacion) {
      throw new NotFoundException('Postulación no encontrada');
    }

    // Crear HTML del contrato
    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="UTF-8">
        <title>Contrato de Trabajo</title>
        <style>
          body { font-family: Arial, sans-serif; margin: 40px; }
          .header { text-align: center; margin-bottom: 30px; }
          .content { line-height: 1.6; }
          .signature { margin-top: 50px; }
          .date { text-align: right; margin-bottom: 20px; }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>CONTRATO DE TRABAJO</h1>
        </div>
        <div class="date">
          Fecha: ${new Date().toLocaleDateString('es-ES')}
        </div>
        <div class="content">
          <p><strong>Contrato ID:</strong> ${contrato.id_contrato}</p>
          <p><strong>Trabajador:</strong> ${postulacion.usuario?.nombre || 'N/A'}</p>
          <p><strong>Email:</strong> ${postulacion.usuario?.correo || 'N/A'}</p>
          <p><strong>Puesto:</strong> ${postulacion.vacante?.descripcion || 'N/A'}</p>
          <p><strong>Fecha de Inicio:</strong> ${new Date(contrato.fecha_inicio).toLocaleDateString('es-ES')}</p>
          <p><strong>Fecha de Finalización:</strong> ${new Date(contrato.fecha_final).toLocaleDateString('es-ES')}</p>
          
          <h3>Términos y Condiciones</h3>
          <p>Por medio del presente contrato, se establece la relación laboral entre las partes mencionadas, bajo los siguientes términos:</p>
          <p>1. El trabajador se compromete a desempeñar las funciones asignadas con dedicación y profesionalismo.</p>
          <p>2. La duración del contrato será desde la fecha de inicio hasta la fecha de finalización especificadas.</p>
          <p>3. Ambas partes acuerdan cumplir con las normativas laborales vigentes.</p>
          
          <div class="signature">
            <p>_________________________</p>
            <p>Firma del Empleador</p>
            <br>
            <p>_________________________</p>
            <p>Firma del Trabajador</p>
          </div>
        </div>
      </body>
      </html>
    `;

    // Generar PDF con Puppeteer
    const browser = await puppeteer.launch({ headless: true });
    const page = await browser.newPage();
    await page.setContent(html);
    const pdfBuffer = await page.pdf({
      format: 'A4',
      margin: { top: '20mm', bottom: '20mm', left: '20mm', right: '20mm' },
    });
    await browser.close();

    return Buffer.from(pdfBuffer);
  }

  async findAll(): Promise<any[]> {
    return this.contratoRepo
      .find()
      .then((contratos) =>
        contratos.map((c) => ({
          ...c,
          pdf_url: `/contrato/${c.id_contrato}/pdf`,
        })),
      )
      .catch((error) => {
        throw new Error('Error al obtener los contratos: ' + error.message);
      });
  }

  async findOne(id_contrato: string) {
    const contrato = await this.contratoRepo.findOneBy({ id_contrato });

    if (!contrato) {
      throw new NotFoundException('No se encontró el contrato');
    }

    // Añadir el pdf_url SIN romper la entidad
    return {
      ...contrato,
      pdf_url: `/contrato/${id_contrato}/pdf`,
    };
  }

  update(
    id_contrato: string,
    updateContratoDto: UpdateContratoDto,
    callback: (err: any, result?: Contrato) => void,
  ) {
    this.contratoRepo
      .findOneBy({ id_contrato })
      .then((contratoEncontrado) => {
        if (!contratoEncontrado) {
          return callback(new NotFoundException('Contrato no encontrado'));
        }

        // Mezclar los cambios
        const contratoActualizado = Object.assign(
          contratoEncontrado,
          updateContratoDto,
        );

        // Guardar cambios
        this.contratoRepo
          .save(contratoActualizado)
          .then((contratoGuardado) => callback(null, contratoGuardado))
          .catch((error) => callback(error));
      })
      .catch((error) => callback(error));
  }

  async remove(id_contrato: string) {
    const contrato = await this.findOne(id_contrato);
    return await this.contratoRepo.remove(contrato);
  }
}
