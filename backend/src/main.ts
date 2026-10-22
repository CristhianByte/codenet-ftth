import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // 1. Habilitar CORS para conexión con Frontend React
  app.enableCors({
    origin: '*',
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS',
    credentials: true,
  });

  // 2. Validación global de campos de entrada (Punto 6 de la rúbrica)
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: false,
      transform: true,
      transformOptions: {
        enableImplicitConversion: true,
      },
    }),
  );

  // 3. Documentación OpenAPI / Swagger (Punto 15 de la rúbrica)
  const config = new DocumentBuilder()
    .setTitle('CodeNet FTTH - API REST')
    .setDescription(
      'Sistema de Gestión, Control, Liquidación y Extracción IA de Órdenes de Trabajo FTTH para Contratistas de Telecomunicaciones (Entel Bolivia). Proyecto Cristhian Ernesto Paye Luna.',
    )
    .setVersion('1.0.0')
    .addBearerAuth(
      {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        name: 'JWT',
        description: 'Ingrese su token JWT generado en el login',
        in: 'header',
      },
      'JWT-auth',
    )
    .addTag('Autenticación y Seguridad', 'Login, registro con fortaleza de contraseña, CAPTCHA y recuperación')
    .addTag('Órdenes de Trabajo (OT)', 'CRUD completo con eliminación lógica y tarifas por evento')
    .addTag('Materiales de Instalación', 'Control de materiales y sumatoria mensual')
    .addTag('Almacén OYM - Inventario de Equipos (Android TV / Routers)', 'Gestión y activación de equipos')
    .addTag('Agente Inteligente - Extractor IA de PDF (Entel FTTH)', 'Extracción inteligente de campos desde la OT')
    .addTag('Reportes y Gráficos Estadísticos', 'Liquidación mensual y analítica para gráficos')
    .addTag('Auditoría - Logs de Acceso', 'Registro de ingresos, salidas, IP, browser y bloqueos')
    .addTag('Integración con Telegram', 'Envío de enlaces de GitHub y demostración en vivo')
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, document, {
    customSiteTitle: 'CodeNet API Docs - Swagger',
  });

  const port = process.env.PORT ?? 3000;
  await app.listen(port);

  console.log(`\n======================================================`);
  console.log(`🚀 SERVIDOR CODENET FTTH ACTIVO EN: http://localhost:${port}`);
  console.log(`📚 DOCUMENTACIÓN SWAGGER EN:       http://localhost:${port}/api/docs`);
  console.log(`======================================================\n`);
}

void bootstrap();
