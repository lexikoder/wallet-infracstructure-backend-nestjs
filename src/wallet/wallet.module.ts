import { Module } from '@nestjs/common';
import { WalletService } from './wallet.service';
import { WalletController } from './wallet.controller';
import { PrismaModule } from 'src/prisma/prisma.module';
import { validateapikeyGuard } from './guards/validateapikey.gaurds';
import { subscriplimitGuard } from './guards/subscriptionlimit.gaurd';

@Module({
  imports:[PrismaModule],
  providers: [WalletService,validateapikeyGuard,subscriplimitGuard],
  controllers: [WalletController]
})
export class WalletModule {}
