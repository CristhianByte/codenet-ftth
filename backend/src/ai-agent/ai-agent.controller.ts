import {
  Controller,
  Post,
  Get,
  Body,
  UseInterceptors,
  UploadedFile,
  UseGuards,
  BadRequestException,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiTags, ApiOperation, ApiConsumes, ApiBearerAuth, ApiBody } from '@nestjs/swagger';
import { AiAgentService } from './ai-agent.service';
import { JwtAuthGuard } from '../auth/guards';

@ApiTags('Agente Inteligente - Extractor IA de PDF (Entel FTTH)')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
@Controller('ai-agent')
export class AiAgentController {
  constructor(private readonly aiAgentService: AiAgentService) {}

  @Post('extract-pdf')
  @ApiOperation({ summary: 'Subir archivo PDF de Orden de Trabajo Entel y extraer campos automáticamente con IA' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        file: {
          type: 'string',
          format: 'binary',
        },
      },
    },
  })
  @UseInterceptors(FileInterceptor('file'))
  async extractFromPdf(@UploadedFile() file: any) {
    if (!file || !file.buffer) {
      throw new BadRequestException('Debe subir un archivo PDF de la Orden de Trabajo');
    }
    return this.aiAgentService.extractFromPdfBuffer(file.buffer);
  }

  @Post('extract-text')
  @ApiOperation({ summary: 'Extraer campos de una Orden de Trabajo a partir de texto / OCR / JSON' })
  extractFromText(@Body('text') text: string) {
    if (!text) {
      throw new BadRequestException('El campo de texto no puede estar vacío');
    }
    return this.aiAgentService.parseEntelOtText(text);
  }

  @Get('sample-orders')
  @ApiOperation({ summary: 'Obtener ejemplos de Órdenes Entel precargadas para demostración inmediata' })
  getSampleOrders() {
    return this.aiAgentService.getSampleOrders();
  }
}
