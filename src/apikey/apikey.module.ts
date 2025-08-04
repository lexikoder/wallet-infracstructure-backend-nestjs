import { Module } from '@nestjs/common';
import { apikeyController } from './apikey.controller';
import { apikeyService } from './apikey.service';
import { PrismaModule } from 'src/prisma/prisma.module';

// import { PassportModule } from '@nestjs/passport';
@Module({
  imports:[PrismaModule],
  controllers: [apikeyController],
  providers: [apikeyService],
  exports: []
})
export class apikeyModule {}   
 