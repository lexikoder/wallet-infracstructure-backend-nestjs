import {
  Body,
  Controller,
  Get,
  HttpCode,
  Param,
  Post,
  Req,
  Res,
} from '@nestjs/common';
import { AuthService } from './auth.service';
import {
  googleDto,
  LoginDto,
  RegisterDto,
  reqotpDto,
  verifyotpDto,
} from './dto/Dto.dto';
import { OAuthService } from './Oauth.service';
import { Request, Response } from 'express';
import { acesstokenpiration, refreshtokenpiration } from 'src/common/constant';
import { Throttle } from '@nestjs/throttler';

@Controller('auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly oauthservice: OAuthService,
  ) {}
  @Post('reqotp')
  @HttpCode(200)
  async reqotp(@Body() reqotpdto: reqotpDto) {
    await this.authService.reqotp(reqotpdto);
    return {
      statusCode:200,
      status: true,
      message: 'otp sent',
    };
  }
  
  @Post('verifyotp')
  @HttpCode(200)
  @Throttle({ default: { limit: 5, ttl: 15 * 60 *1000 } })
  async verifyotp(@Body() verifyotpdto: verifyotpDto) {
    await this.authService.verifyotp(verifyotpdto);
    return {
      statusCode:200,
      status: true,
      message: 'otp verified',
    };
  }

  @Post('register')
  @HttpCode(200)
  async register(@Body() registerDto: RegisterDto) {
    const data = await this.authService.register(registerDto);
    return {
      statusCode:200,
      status: true,
      message: 'User created successfully',
    };
  }

  @Post('login')
  @HttpCode(200)
  async login(@Res() res: Response, @Body() loginDto: LoginDto) {
    const { accessToken, refreshToken } =
      await this.authService.login(loginDto);

    res.cookie('accessToken', accessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: acesstokenpiration * 60 * 1000, // in  minutes
    });

    res.cookie('refreshToken', refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: refreshtokenpiration * 24 * 60 * 60 * 1000, // in  days
    });
    console.log(99);
    return res.json({
      statusCode:200,
      status: true,
      message: 'Login successful',
    })
    // return await this.authService.login(loginDto)
  }

  @Post('getrefresaccesstoken')
  @HttpCode(200)
  async getrefresaccesstoken(@Req() req: Request, @Res() res: Response) {
    const refreshToken = req.cookies.refreshToken;
    const { accessToken } =
      await this.authService.refreshAccessToken(refreshToken);

    res.cookie('accessToken', accessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: acesstokenpiration * 60 * 1000, // in  minutes
    });

    return {
      statusCode:200,
      status: true,
      message: 'Accesstoken generated',
    };
    // return await this.authService.login(loginDto)
  }

  @Post('logout')
  @HttpCode(200)
  async logout(@Req() req: Request, @Res() res: Response) {
    const refreshToken = req.cookies.refreshToken;
    await this.authService.logout(refreshToken);

    res.clearCookie('refreshToken', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
    });

    res.clearCookie('accessToken', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
    });

    return  res.json({
      statusCode:200,
      status: true,
      message: 'Logged out successfully',
    });
    // return await this.authService.login(loginDto)
  }
  
  
  

  @Post('google')
  @HttpCode(200)
  async google(@Body() googledto: googleDto) {
    const data = await this.oauthservice.loginWithGoogle(googledto);
    return {
      statusCode:200,
      status: true,
      message: 'User created successfully',
      
    };
    // return await this.authService.login(loginDto)
  }
}
