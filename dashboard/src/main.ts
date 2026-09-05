import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import { HttpExceptionFilter } from './httpexception.filter';
import { PrismaExceptionfilter } from './prismaexception.filter';
const cookieParser = require('cookie-parser');

(BigInt.prototype as any).toJSON = function () {
  return this.toString();
};

async function bootstrap() {
    const app = await NestFactory.create(AppModule);
    
    app.setGlobalPrefix('dashboard');
    app.useGlobalFilters(new HttpExceptionFilter(), new PrismaExceptionfilter());

    app.use(cookieParser());

    app.enableCors({
        origin: 'http://localhost:3000',
        credentials: true,
    });

    app.useGlobalPipes(new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
    }));
    await app.listen(process.env.PORT ?? 3000);
}
bootstrap();
