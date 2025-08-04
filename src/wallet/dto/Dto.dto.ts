import { OmitType } from '@nestjs/mapped-types';
import { IsString } from 'class-validator';
import { Network } from 'generated/prisma';


export class WalletDto {
  @IsString()
  mnemonic:string
  // @IsString()
  walletId:number
  @IsString()
  token:string
  @IsString()
  fromaddress:string
  @IsString()
  toaddress:string
  @IsString()
  amount:string
  @IsString()
  network?:Network
}
export class createWalletDto extends OmitType(WalletDto, ['mnemonic','token','fromaddress','toaddress','amount','walletId'] as const)  {
  
}

export class getDefaultAddressDto extends OmitType(WalletDto, ['mnemonic','token','fromaddress','toaddress','amount','network'] as const) {
  
}

export class getAllAddressDto extends OmitType(WalletDto, ['mnemonic','token','fromaddress','toaddress','amount','network'] as const) {
  
}
export class getBalanceDto extends OmitType(WalletDto, ['mnemonic','fromaddress','toaddress','amount','network'] as const) {
  
}

export class transferDefaultDto extends OmitType(WalletDto, ['network'] as const) {
  
}

