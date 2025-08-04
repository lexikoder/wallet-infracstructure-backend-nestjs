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

import { decrypt } from 'src/utils/encrypt';

@Injectable()
export class apikeyService {
  constructor(private readonly prismaService: PrismaService) {}
  async decryptApikey(decryptapikeyDto: string): Promise<string | null> {
    try {
      const id = decryptapikeyDto;
      console.log(id);
      const subapikey =
        await this.prismaService.prisma.subscriptionApiKey.findUnique({
          // +id the + converts id in string to number
          where: { userId: +id },
        });
      if (!subapikey) {
        throw new HttpException('data not found', 404);
      }
      const decryptdata = {
        iv: subapikey.apikeyiv,
        encryptedkey: subapikey.apikeyencryptedkey,
      };
      const apikey = decrypt(decryptdata);

      return apikey;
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
