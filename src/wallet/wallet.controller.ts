import {
  Body,
  Controller,
  Get,
  HttpCode,
  Param,
  Post,
  Query,
  Req,
  Res,
  UseGuards,
} from '@nestjs/common';
import { createWalletDto, getAllAddressDto, getBalanceDto, getDefaultAddressDto, transferDefaultDto } from './dto/Dto.dto';
import { WalletService } from './wallet.service';
import { validateapikeyGuard } from './guards/validateapikey.gaurds';
import { subscriplimitGuard } from './guards/subscriptionlimit.gaurd';

@Controller('wallet')
@UseGuards(validateapikeyGuard,subscriplimitGuard)
export class WalletController {
    constructor(
        private readonly walletservice: WalletService,
      ) {}
    @Post('createwallet')
      @HttpCode(200)
      async createwallet(@Body() createwalletdto: createWalletDto) {
        const data =await this.walletservice.createwallet(createwalletdto);
        return {
          statusCode:200,
          status: true,
          message: 'wallet created successfully',
          data: data
        }
      }

      @Get('getdefaultaddress/:walletId')
      @HttpCode(200)
      async getDefaultAddress(@Param() getdefaultaddressdto: getDefaultAddressDto) {
        console.log(getdefaultaddressdto,"ff")
        const data =await this.walletservice.getDefaultAddress(getdefaultaddressdto)
        return {
          statusCode:200,
          status: true,
          message: 'successfully returned wallet address',
          data: data
        }
      }

      @Get('getaddresses/:walletId')
      @HttpCode(200)
      async getAllAddresses(@Param() getalladdressdto: getAllAddressDto) {
        const data =await this.walletservice.getAllAddresses(getalladdressdto)
        return {
          statusCode:200,
          status: true,
          message: 'successfully returned wallet addresses',
          data: data
        }
      }

      @Get('getBalance')
      @HttpCode(200)
      async getBalance(@Query() getbalancedto: getBalanceDto) {
        const data =await this.walletservice.getBalance(getbalancedto)
        return {
          statusCode:200,
          status: true,
          message: 'successfully returned wallet balance',
          data: data
        }
      }

      @Get('createtransferdefault')
      @HttpCode(200)
      async transferDefault(@Query() transferdefaultdto: transferDefaultDto) {
        const data =await this.walletservice.transferDefault(transferdefaultdto)
        return {
          statusCode:200,
          status: true,
          message: 'Successfully transfered token',
          data: data
        }
      }
}
