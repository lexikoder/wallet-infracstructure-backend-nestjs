import { Controller, Get, Param, Request, UseGuards } from '@nestjs/common';
import { apikeyService } from './apikey.service';
import { JwtAuthGuard } from 'src/auth/guards/jwt-auth.guard';
import { RolesGuard } from 'src/auth/guards/roles-guards';
import { Roles } from 'src/auth/decorators/roles.decorators';
import { UserRole } from 'src/common/constant';

@Controller('apikey')
export class apikeyController {
  constructor(private readonly apikeyservice: apikeyService) {}

  @Roles(UserRole.USER)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Get('decryptapikey/:id')
  async decryptapikey(@Param('id') decryptapikeydto: string) {
    const apikey = await this.apikeyservice.decryptApikey(decryptapikeydto);
    return {
      status: true,
      message: 'api key ',
      data: {
        apikey,
      },
    };
    // return await this.authService.login(loginDto)
  }
}
