import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  // Lets the Expo web app (a different origin, localhost:8081) call the API.
  app.enableCors();
  // Checks every DTO-typed body; unknown fields are rejected, so a client can't sneak in userId.
  app.useGlobalPipes(
    new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }),
  );
  // Closes the database connection cleanly when the server stops.
  app.enableShutdownHooks();
  await app.listen(process.env.PORT ?? 3000);
}
await bootstrap();
