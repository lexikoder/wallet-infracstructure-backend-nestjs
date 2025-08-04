import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { apikeyModule } from './apikey/apikey.module';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { APP_GUARD } from '@nestjs/core';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { WalletModule } from './wallet/wallet.module';




@Module({
  imports: [ConfigModule.forRoot({
isGlobal:true,
  }), ThrottlerModule.forRoot([{
    // 100 request in 5 minutes 
    ttl:60*60*1000,
    limit:100
  }]),
  apikeyModule, PrismaModule, AuthModule, WalletModule], 
  controllers: [AppController],
  providers: [AppService,{
    provide:APP_GUARD,
    useClass:ThrottlerGuard
  }],
}) 
export class AppModule {}
