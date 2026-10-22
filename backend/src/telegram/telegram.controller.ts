import { Controller, Post, Body } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { TelegramService } from './telegram.service';
import { TelegramNotificationDto } from './telegram.dto';

@ApiTags('Integración con Telegram')
@Controller('telegram')
export class TelegramController {
  constructor(private readonly telegramService: TelegramService) {}

  @Post('send-notification')
  @ApiOperation({
    summary:
      'Enviar dirección de GitHub y enlace de despliegue gratuito al Inbox de Telegram',
  })
  sendNotification(@Body() payload: TelegramNotificationDto) {
    return this.telegramService.notifyTelegram(payload);
  }
}
