import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { BadRequestException, ValidationPipe } from '@nestjs/common';
import cookieParser from 'cookie-parser'
import 'dotenv/config';
import { NestExpressApplication } from '@nestjs/platform-express';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule)
  app.use(cookieParser())
  app.useGlobalPipes(new ValidationPipe({
    stopAtFirstError: true,
    exceptionFactory: (errors) => {
      const constraints = errors[0].constraints || {}
      const message = Object.values(constraints)[0] || 'validation failed'
      return new BadRequestException(message)
    }
  }))
  app.enableCors({
    origin: `${process.env.NEXT_PUBLIC_AUTH_FRONTEND_URL}`,
    credentials: true
  })
  app.listen(process.env.NEXT_PUBLIC_ADMIN_BACKEND_PORT!)
}

bootstrap();
