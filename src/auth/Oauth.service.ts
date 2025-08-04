import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { JwtService } from '@nestjs/jwt';
import { OAuth2Client } from 'google-auth-library';
import { googleDto } from 'src/auth/dto/Dto.dto';


@Injectable()

export class OAuthService {
    
  private googleclient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

  constructor(
    private readonly prismaService: PrismaService,
    private readonly jwtService: JwtService,
  ) {}

  async loginWithGoogle(googleDto: googleDto) {
    const { id } = googleDto;

    const ticket = await this.googleclient.verifyIdToken({
      idToken: id,
      audience: process.env.GOOGLE_CLIENT_ID!,
    });

    const payload = ticket.getPayload();
    const email = payload?.email;

    if (!email) {
      throw new UnauthorizedException('No email found');
    }

    let user = await this.prismaService.prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      user = await this.prismaService.prisma.user.create({
        data: {
          email: email,
          username:email
        },
      });
    }

    const token = this.jwtService.sign({
      userId: user.id,
      role: user.role,
    });

    const { password: passwordremoved, ...result } = user;
    return {
      token,
      ...result,
    };
  }
}

