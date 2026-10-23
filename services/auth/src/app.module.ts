import { Module } from '@nestjs/common';
import { AuthModule } from './authentication/auth.module';

@Module({
  imports: [AuthModule],
  controllers: [],
  providers: [],
})

export class AppModule {}
