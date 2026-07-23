import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import cookieParser, * as CookieParser from 'cookie-parser'
import 'dotenv/config';


async function bootstrap() {
  const app = await NestFactory.create(AppModule)
  app.use(cookieParser())
  app.useGlobalPipes(new ValidationPipe())
  app.enableCors({
    origin: 'http://localhost:5173',
    methods: 'GET,HEAD,PATCH,PUT,POST,DELETE',
    credentials: true
  })
  await app.listen(process.env.PORT ?? 3000)
}
bootstrap();
