import { Module } from '@nestjs/common';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { PrismaModule } from 'src/prisma/prisma.module';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { JwtStrategy } from './strategies/jwt.strategy';
import { RolesGuard } from './guards/roles-guards';
import { OAuthService } from './Oauth.service';
import {CacheModule} from '@nestjs/cache-manager'



@Module({
  imports:[PrismaModule,PassportModule,
     CacheModule.register({
      isGlobal:true
     }),
     JwtModule.register({
      secret: process.env.JWT_SECRETS,
      // signOptions: { expiresIn: '1200s' },
    })],
  controllers: [AuthController],
  providers: [AuthService,OAuthService,JwtStrategy,RolesGuard], 
  exports:[PassportModule,RolesGuard]
})
export class AuthModule {}      
