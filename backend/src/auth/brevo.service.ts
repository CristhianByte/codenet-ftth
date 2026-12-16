import {
  BadRequestException,
  Injectable,
  Logger,
  ServiceUnavailableException,
} from '@nestjs/common';

/** Envío real de correo mediante la API REST de Brevo (configuración solo por variables de entorno). */
@Injectable()
export class BrevoService {
  private readonly logger = new Logger(BrevoService.name);

  async enviarPin(correo: string, nombre: string, pin: string): Promise<void> {
    const apiKey = process.env.BREVO_API_KEY;
    const remitente = process.env.MAIL_FROM_EMAIL;
    const nombreRemitente = process.env.MAIL_FROM_NAME || 'CodeNet FTTH';

    if (!apiKey) {
      throw new ServiceUnavailableException(
        'El servicio de correo no está configurado. Contacte al administrador del sistema.',
      );
    }
    if (!remitente) {
      throw new ServiceUnavailableException(
        'No hay una dirección de correo remitente configurada.',
      );
    }

    const destinatario = (nombre || '').trim() || correo;
    const html = `
      <div style="background:#f1f5f9;padding:32px 12px;font-family:Arial,Helvetica,sans-serif;">
        <div style="max-width:560px;margin:0 auto;background:#ffffff;border-radius:16px;overflow:hidden;border:1px solid #e2e8f0;">
          <div style="background:linear-gradient(135deg,#2563eb,#0ea5e9);padding:24px;color:#ffffff;">
            <h1 style="margin:0;font-size:22px;">CodeNet FTTH</h1>
            <p style="margin:6px 0 0;font-size:13px;opacity:.9;">Sistema de Gestión y Liquidación de Órdenes</p>
          </div>
          <div style="padding:28px;color:#0f172a;">
            <h2 style="margin:0 0 12px;font-size:18px;">Hola, ${destinatario}</h2>
            <p style="margin:0 0 18px;font-size:14px;line-height:1.6;color:#475569;">
              Recibimos una solicitud para restablecer tu contraseña. Usa el siguiente código de verificación:
            </p>
            <div style="text-align:center;margin:24px 0;">
              <div style="display:inline-block;padding:16px 28px;border-radius:12px;background:#eff6ff;border:1px dashed #2563eb;">
                <span style="font-size:32px;letter-spacing:8px;font-weight:700;color:#1d4ed8;">${pin}</span>
              </div>
            </div>
            <p style="margin:0 0 8px;font-size:13px;color:#475569;">Este código es válido por <strong>15 minutos</strong>.</p>
            <p style="margin:0;font-size:12px;color:#94a3b8;">Si no solicitaste este cambio, ignora este correo.</p>
          </div>
          <div style="padding:16px;text-align:center;background:#f8fafc;color:#64748b;font-size:11px;">
            © CodeNet FTTH • Bolivia
          </div>
        </div>
      </div>`;

    try {
      const respuesta = await fetch('https://api.brevo.com/v3/smtp/email', {
        method: 'POST',
        headers: {
          'api-key': apiKey,
          'Content-Type': 'application/json',
          accept: 'application/json',
        },
        body: JSON.stringify({
          sender: { email: remitente, name: nombreRemitente },
          to: [{ email: correo, name: destinatario }],
          subject: 'CodeNet FTTH - Código de verificación',
          htmlContent: html,
        }),
      });

      if (!respuesta.ok) {
        const detalle = await respuesta.text().catch(() => '');
        this.logger.error(`Brevo rechazó el envío (${respuesta.status}): ${detalle.slice(0, 240)}`);
        throw new BadRequestException(
          'No se pudo enviar el código de verificación a su correo. Intente nuevamente más tarde.',
        );
      }
    } catch (error) {
      if (error instanceof BadRequestException || error instanceof ServiceUnavailableException) {
        throw error;
      }
      this.logger.error(`Error al enviar correo con Brevo: ${String(error)}`);
      throw new BadRequestException(
        'No se pudo enviar el código de verificación a su correo. Intente nuevamente más tarde.',
      );
    }
  }
}
