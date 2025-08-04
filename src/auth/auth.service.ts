import {
  ConflictException,
  HttpException,
  Inject,
  Injectable,
  InternalServerErrorException,
  ServiceUnavailableException,
  UnauthorizedException,
} from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import {
  LoginDto,
  refressAceesstokenDto,
  RegisterDto,
  reqotpDto,
  verifyotpDto,
} from './dto/Dto.dto';
import * as bcrypt from 'bcrypt';
import { JwtService } from '@nestjs/jwt';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { Cache } from 'cache-manager';
import { generateOTP } from 'src/utils/generateOtp';
import { nodemailerOtp } from 'src/utils/sendEmail';
import { OtpCacheData } from 'src/common/interfaces/interfaces.auth';
import { v4 as uuidv4 } from 'uuid';
import { encrypt } from 'src/utils/encrypt';
import * as crypto from 'crypto';
import {
  acesstokenpiration,
  refreshtokenExpiredAt,
  refreshtokenpiration,
} from 'src/common/constant';



interface TokenPair {
  accessToken: string;
  refreshToken: string;
}


@Injectable()
export class AuthService {
  constructor(
    @Inject(CACHE_MANAGER) private cacheManager: Cache,
    private readonly prismaService: PrismaService,
    private readonly jwtService: JwtService,
  ) {}

  async reqotp(reqotpdto: reqotpDto) {
    const { email } = reqotpdto;
    const otp = generateOTP();

    const expirytimeinminutes = 10;
    const expiredat = Date.now() + expirytimeinminutes * 60 * 1000;
    const cahcedval = {
      otp: otp,
      expiresAt: expiredat, // 10 minutes
      verified: false,
    };

    await nodemailerOtp(email, otp, expirytimeinminutes);
    await this.cacheManager.set(email, cahcedval, expiredat);
    // await this.cacheManager.del('yourKey');
  }

  async verifyotp(verifyotpdto: verifyotpDto) {
    const { email, otp } = verifyotpdto;

    const cached = await this.cacheManager.get<OtpCacheData>(email);
    if (!cached) {
      throw new HttpException('otp not yet requested', 400);
    }
    const now = Date.now();
    if (now > cached.expiresAt) {
      await this.cacheManager.del(email);
      throw new HttpException('OTP expired', 400);
    }

    if (cached.verified === true) {
      throw new HttpException('OTP verified already', 400);
    }

    if (cached.otp === otp.trim()) {
      // delete otpCache[email] should occur when you register
      cached.verified = true;
    } else {
      throw new HttpException('Invalid Otp', 400);
    }
  }

  // :Promise<Omit<User, 'password'>>
  async register(registerDto: RegisterDto) {
    const { email, password, username } = registerDto;
    // use this if we extend prisma client in the prisma configuration
    // const existingUser = await this.prismaService.user.findUnique({
    //     where:{email}
    // })
    const existingEmail = await this.prismaService.prisma.user.findUnique({
      where: { email },
    });
    const existingUsername = await this.prismaService.prisma.user.findUnique({
      where: { username },
    });
    if (existingEmail || existingUsername) {
      throw new HttpException('User already exists', 409);
    }
    const cached = await this.cacheManager.get<OtpCacheData>(email);
    if (!cached || !cached.verified) {
      throw new HttpException('otp not yet requested', 400);
    }
    await this.cacheManager.del(email);
    const hashedPassword = await bcrypt.hash(password, 10);
    let apikey = uuidv4();
    const encryptedData = encrypt(apikey);
    const hashedapikey = crypto
      .createHash('sha256')
      .update(apikey)
      .digest('hex');
    const encryptapikey = {
      iv: encryptedData.iv,
      encryptedkey: encryptedData.encryptedkey,
      hashedkey: hashedapikey,
    };

    await this.prismaService.prisma.$transaction(async (tx) => {
      const newlycreatedUser = await tx.user.create({
        data: {
          email: email,
          password: hashedPassword,
          username,
        },
      });

      const newlysubapikey = await tx.subscriptionApiKey.create({
        data: {
          apikeyiv: encryptedData.iv,
          apikeyencryptedkey: encryptedData.encryptedkey,
          apikeyhashedkey: hashedapikey,
          userId: newlycreatedUser.id,
        },
      });
    });
  }
  //  Promise<Omit<User, 'password'> & { token: string } | undefined>

  async login(loginDto: LoginDto): Promise<TokenPair> {
    try {
      const { email, password } = loginDto;
      const User = await this.prismaService.prisma.user.findUnique({
        where: { email },
      });
      console.log(4);
      if (!User) {
        throw new UnauthorizedException('no user found');
      }
      if (!User.password) {
        throw new UnauthorizedException('no user found');
      }
      console.log(1);
      const ispasswordcorrect = await bcrypt.compare(password, User.password);
      if (!ispasswordcorrect) {
        throw new UnauthorizedException('Invalid credentials');
      }
//      console.log(process.env.NODE_ENV,"tt")
// console.log(User.id,User.role,acesstokenpiration);
      const accessToken = this.jwtService.sign(
        { userId: User.id, role: User.role },
        { expiresIn: `${acesstokenpiration}m` },
      );
      console.log(3);
      const refreshToken = this.jwtService.sign(
        { userId: User.id },
        { expiresIn: `${refreshtokenpiration}d` },
      );
 console.log(refreshtokenExpiredAt);
      const refrestokendb = await this.prismaService.prisma.refreshToken.create(
        {
          data: {
            userId: User.id,
            refreshtoken: refreshToken,
            //expires in 1 day
            // 1 * 24 * 60 * 60 * 1000
            expiredat: refreshtokenExpiredAt,
          },
        },
      );
      //  const { password:passwordremoved, ...result } = User;

      return { accessToken, refreshToken };
    } catch (error) {
        console.log(error)
      if (error instanceof UnauthorizedException) {
        throw error; // let NestJS handle it as a 401
      }
      if (error.code === 'P2002') {
        throw new ConflictException('Duplicate data found'); // let NestJS handle it as a 401
      }
      if (error.code === 'P1001') {
        throw new ServiceUnavailableException(
          'Cannot connect to the database.',
        ); // let NestJS handle it as a 401
      }

      throw new InternalServerErrorException('Something went wrong');
    }
  }

  async refreshAccessToken(refressaceesstokendto: refressAceesstokenDto) {
    try {
      const { refreshtoken } = refressaceesstokendto;
      //    const refreshToken = req.cookies.refreshToken;
      //   if (!refreshToken) {
      //     throw new AppError("Refresh token not provided", 401);
      //   }
      const refreshtokend =
        await this.prismaService.prisma.refreshToken.findUnique({
          where: { refreshtoken },
        });
      if (!refreshtokend) {
        throw new HttpException('Invalid refresh token', 403);
      }
      if (Date.now() > refreshtokend.expiredat) {
        await this.prismaService.prisma.refreshToken.delete({
          where: { refreshtoken },
        });
        throw new HttpException('Invalid refresh token', 403);
      }

      const { userId } = this.jwtService.verify(refreshtoken);

      const User = await this.prismaService.prisma.user.findUnique({
        where: { id: userId },
      });
      if (!User) {
        throw new HttpException('User not found', 404);
      }

      const accessToken = this.jwtService.sign(
        { userId: User.id, role: User.role },
        { expiresIn: `${acesstokenpiration}m` },
      );

      return { accessToken };
    } catch (error) {
      if (error instanceof UnauthorizedException) {
        throw error; // let NestJS handle it as a 401
      }
      if (error.code === 'P2002') {
        throw new ConflictException('Duplicate data found'); // let NestJS handle it as a 401
      }
      if (error.code === 'P1001') {
        throw new ServiceUnavailableException(
          'Cannot connect to the database.',
        ); // let NestJS handle it as a 401
      }

      throw new InternalServerErrorException('Something went wrong');
    }
  }

  async logout(refressaceesstokendto: refressAceesstokenDto) {
    try {
      const { refreshtoken } = refressaceesstokendto;

      if (refreshtoken) {
        await this.prismaService.prisma.refreshToken.delete({
          where: { refreshtoken },
        });
      }
    } catch (error) {
      if (error instanceof UnauthorizedException) {
        throw error; // let NestJS handle it as a 401
      }
      if (error.code === 'P2002') {
        throw new ConflictException('Duplicate data found'); // let NestJS handle it as a 401
      }
      if (error.code === 'P1001') {
        throw new ServiceUnavailableException(
          'Cannot connect to the database.',
        ); // let NestJS handle it as a 401
      }

      throw new InternalServerErrorException('Something went wrong');
    }
  }

  
}
