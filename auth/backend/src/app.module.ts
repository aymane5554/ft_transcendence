import { Module, NestModule, MiddlewareConsumer, RequestMethod } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './modules/authentication/auth.module';
import { token_middleware } from './auth.middleware'


@Module({
  imports: [AuthModule],
  controllers: [AppController],
  providers: [AppService],
})

export class AppModule {
  
}

// export class AppModule implements NestModule {
//   configure(consumer: MiddlewareConsumer) {
//     consumer.apply(token_middleware).forRoutes(
//       { path: 'auth/login', method: RequestMethod.GET },
//       { path: 'auth/register', method: RequestMethod.GET }
//     )
//   }
// }
