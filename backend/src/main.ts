import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { BadRequestException, ValidationPipe } from '@nestjs/common';
import cookieParser, * as CookieParser from 'cookie-parser'
import 'dotenv/config';

async function bootstrap() {
  const app = await NestFactory.create(AppModule)
  app.use(cookieParser())
  app.useGlobalPipes(new ValidationPipe({
    stopAtFirstError: true,
    exceptionFactory: (errors) => {
      const first_error = errors[0]
      const constraints = first_error.constraints || {}
      const first_message = Object.values(constraints)[0] || 'validation failed'
      return new BadRequestException(first_message)
    }
  }))
  app.enableCors({
    origin: `http://localhost:${process.env.FRONTEND_PORT}`,
    credentials: true
  })
  await app.listen(process.env.BACKEND_PORT || 4500)
}

bootstrap();
