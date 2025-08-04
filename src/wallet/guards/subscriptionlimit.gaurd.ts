import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import * as crypto from 'crypto';
import { planLimits } from 'src/config/apiKeyAccessConfig';
import { PATH_METADATA } from '@nestjs/common/constants';
import { PrismaService } from 'src/prisma/prisma.service';

interface InputJsonValue {
  apitype: string;
  count: number;
  expiresat: number;
}

@Injectable()
export class subscriplimitGuard implements CanActivate {
  constructor(
    private reflector: Reflector,
    private readonly prismaService: PrismaService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const globalPrefix = 'api';
    const req = context.switchToHttp().getRequest();
    let finalRoutePath = '';
    const controllerPath = this.reflector.get<string>(
      PATH_METADATA,
      context.getClass(),
    );

    const handlerPath = this.reflector.get<string>(
      PATH_METADATA,
      context.getHandler(),
    );
    if (handlerPath.includes(':')) {
      finalRoutePath = `/${globalPrefix}/${controllerPath}/${handlerPath.replace(/\/:[^\/]+$/, '')}`;
      console.log(finalRoutePath)
    } else {
      // this automatically contains the global prefix
      finalRoutePath = req.originalUrl.split('?')[0];
    }

    const apiKey = req.apikey;
    
    console.log(finalRoutePath)
    const hashedapikey = crypto
      .createHash('sha256')
      .update(apiKey)
      .digest('hex');
      
    const subapikey =
      await this.prismaService.prisma.subscriptionApiKey.findUnique({
        where: { apikeyhashedkey: hashedapikey },
      });
    console.log(subapikey)
    if (!subapikey) {
      throw new ForbiddenException('invalid apikey');
    }

    if (subapikey?.apicount.length === 0) {
      console.log("fff")
      await this.prismaService.prisma.subscriptionApiKey.update({
        where: { id: subapikey.id },
        data: {
          apicount: [
            {
              apitype: finalRoutePath,
              count: 1,
              expiresat: Date.now() + 15 * 60 * 1000,
            },
          ],
        },
      });
      return true;
    }
   
    const apicount_ = subapikey?.apicount as unknown as InputJsonValue[];
    console.log(apicount_,"p")
    const value = apicount_?.find(
      (apicountval) => apicountval?.apitype === finalRoutePath,
    );

    if(!value){
       apicount_.push({
              apitype: finalRoutePath,
              count: 1,
              expiresat: Date.now() + 15 * 60 * 1000,
            })
       await this.prismaService.prisma.subscriptionApiKey.update({
        where: { id: subapikey.id },
        data: {
          // @ts-ignore
          apicount: apicount_
        },
      });
      return true;
    }
    // console.log(value,"p")
    // Date.now() + 30 * 24 * 60 * 60 * 1000  means 30 days from now
    if (value && Date.now() > value.expiresat) {
      value.count = 1;
      value.expiresat = Date.now() + 15 * 60 * 1000;
      await this.prismaService.prisma.subscriptionApiKey.update({
        where: { id: subapikey.id },
        data: {
          // @ts-ignore
          apicount: apicount_,
        },
      });
      return true;
    }
    console.log(planLimits['Free'][finalRoutePath],finalRoutePath)
    if (
      value &&
      subapikey.subscription === 'Free' &&
      value.count >= planLimits['Free'][finalRoutePath]
    ) {
      throw new ForbiddenException(
        'exceeded your free tiral limit wait till 30 days ',
      );
    } else if (
      value &&
      subapikey.subscription === 'Premium' &&
      value.count >= planLimits['Premium'][finalRoutePath]
    ) {
      throw new ForbiddenException(
        'exceeded your premium trial limit wait till 30 days',
      );
    }

    if (value) {
      value.count += 1;
      await this.prismaService.prisma.subscriptionApiKey.update({
        where: { id: subapikey.id },
        data: {
          // @ts-ignore
          apicount: apicount_,
        },
      });
      return true;
    }
    return false;
  }
}
