import { CanActivate, ExecutionContext, ForbiddenException, Injectable } from "@nestjs/common";
import * as crypto from "crypto";
import { PrismaService } from "src/prisma/prisma.service";

@Injectable()
export class validateapikeyGuard implements CanActivate{

     constructor (private readonly prismaService: PrismaService){
     

     }

     async canActivate(context:ExecutionContext): Promise<boolean> {

        const req = context.switchToHttp().getRequest()
        const apiKey = req.headers["x-api-key"];
        if(!apiKey){
            throw new ForbiddenException("access denied no apikey provided.please try again")
        }
        const hashedapikey = crypto.createHash("sha256").update(apiKey).digest("hex");
        const subapikey = await this.prismaService.prisma.subscriptionApiKey.findUnique({
      where: { apikeyhashedkey: hashedapikey},
    });
        if(!subapikey){
            throw new ForbiddenException("invalid apikey")
        }
         req.apikey = apiKey;
        return true
     
     }

}