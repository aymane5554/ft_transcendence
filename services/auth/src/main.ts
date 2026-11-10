import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { BadRequestException, ValidationPipe } from '@nestjs/common';
import cookieParser from 'cookie-parser'
import { NestExpressApplication } from '@nestjs/platform-express';


async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule)
  app.set('trust proxy', 1);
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
    origin: `${process.env.NEXT_PUBLIC_AUTH_FRONTEND_URL}`,
    credentials: true
  })
  await app.listen(process.env.NEXT_PUBLIC_AUTH_BACKEND_PORT!)
}
bootstrap();
