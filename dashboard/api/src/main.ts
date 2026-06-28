import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap() {
    const app = await NestFactory.create(AppModule);
    app.enableShutdownHooks();
  await app.listen(process.env.PORT ?? 9000, '0.0.0.0');
}
bootstrap();
