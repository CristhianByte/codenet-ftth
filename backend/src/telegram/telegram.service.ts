import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { TelegramNotificationDto } from './telegram.dto';

@Injectable()
export class TelegramService {
  constructor(private configService: ConfigService) {}

  async notifyTelegram(payload: TelegramNotificationDto) {
    const botToken =
      payload.botToken || this.configService.get<string>('TELEGRAM_BOT_TOKEN');
    const chatId =
      payload.chatId || this.configService.get<string>('TELEGRAM_CHAT_ID');

    const studentName = payload.nombreEstudiante || 'Cristhian Ernesto Paye Luna';
    const message = `🚀 *PROYECTO SISTEMA CODENET FTTH - ENTEL BOLIVIA*
━━━━━━━━━━━━━━━━━━━━━━━━━━━━
👤 *Estudiante:* ${studentName}
🎯 *Objetivo:* Sistema de Gestión, Liquidación y Control de Órdenes de Trabajo e Instalaciones FTTH (Contratista Entel)
💻 *Frontend:* React + Vite + TypeScript (Modo Oscuro Marina)
⚙️ *Backend:* NestJS + TypeORM + PostgreSQL + Swagger
🤖 *Agente IA:* Extractor inteligente de PDFs de OT Entel
📦 *Contenedores:* Docker & Kubernetes (K8s)

🔗 *Repositorio de GitHub:*
${payload.githubUrl}

🌐 *Aplicación Desplegada (Demo En Vivo):*
${payload.demoUrl}

📝 *Notas adicionales:* ${payload.comentarios || 'Proyecto individual completo de 60 puntos.'}
━━━━━━━━━━━━━━━━━━━━━━━━━━━━
⏰ *Fecha y Hora:* ${new Date().toLocaleString('es-BO', { timeZone: 'America/La_Paz' })}`;

    if (botToken && chatId) {
      try {
        const response = await fetch(
          `https://api.telegram.org/bot${botToken}/sendMessage`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              chat_id: chatId,
              text: message,
              parse_mode: 'Markdown',
            }),
          },
        );

        const data = await response.json();
        if (data.ok) {
          return {
            success: true,
            status: 'ENVIADO_A_TELEGRAM',
            message: 'Mensaje enviado exitosamente al Inbox de Telegram.',
            telegramResponse: data,
          };
        } else {
          return {
            success: false,
            status: 'ERROR_TELEGRAM_API',
            message: data.description || 'Error al comunicarse con la API de Telegram.',
            simulatedMessage: message,
          };
        }
      } catch (err: any) {
        return {
          success: false,
          status: 'ERROR_CONEXION',
          message: err.message,
          simulatedMessage: message,
        };
      }
    }

    // Modo simulación cuando no se ha provisto aún el Token en .env
    return {
      success: true,
      status: 'MODO_DEMO_PREPARADO',
      message:
        'Mensaje estructurado y listo. Configure TELEGRAM_BOT_TOKEN y TELEGRAM_CHAT_ID en su archivo .env para el envío automático a su inbox.',
      messageFormatted: message,
      directTelegramShareUrl: `https://t.me/share/url?url=${encodeURIComponent(
        payload.demoUrl,
      )}&text=${encodeURIComponent(message)}`,
    };
  }
}
