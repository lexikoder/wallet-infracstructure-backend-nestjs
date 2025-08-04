import { PartialType,OmitType } from '@nestjs/mapped-types';
import { IsEmail, IsString, MinLength } from 'class-validator';

export class UserDto {
  id: number;
  username: string;
  @IsEmail({}, { message: 'Please provide a valid email' })
  email: string;
  @IsString()
  @MinLength(6, { message: 'Password must be at least 6 characters long' })
  password: string;
  @IsString()
  @MinLength(6, { message: 'Otp must be at least 6 characters long' })
  otp: string;
  refreshtoken: string;
}
export class RegisterDto extends OmitType(UserDto, ['id','otp','refreshtoken'] as const)  {
  
}

export class LoginDto extends OmitType(UserDto, ['id','username','otp','refreshtoken'] as const) {
  
}

export class reqotpDto extends OmitType(UserDto, ['id','username','password','otp','refreshtoken'] as const) {
  
}

export class verifyotpDto extends OmitType(UserDto, ['id','username','password','refreshtoken'] as const) {
  
}
export class refressAceesstokenDto extends OmitType(UserDto, ['id','username','email','password','otp'] as const) {
  
}
export class decryptapikeyDto extends OmitType(UserDto, ['username','email','password','otp','refreshtoken'] as const) {
  
}

export class googleDto  {
  // @IsEmail({},{message:"Please provide a valid email"})
  id: string;

  // @IsString()
  // @MinLength(6,{message:"Password must be at least 6 characters long"})
  // password:string
}

export class UpdateRegisterDto extends PartialType(RegisterDto) {}
