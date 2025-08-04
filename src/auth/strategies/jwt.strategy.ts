import { Injectable } from "@nestjs/common";
import { PassportStrategy } from "@nestjs/passport";
import { Request } from "express";
import { ExtractJwt, Strategy } from "passport-jwt";

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy,'jwt'){
    constructor() {
    const jwtSecret = process.env.JWT_SECRETS;
    
    if (!jwtSecret) {
      throw new Error('JWT_SECRETS environment variable is not defined');
    }
    super({
      // use this if  accesstoken is gotten from cookies
      jwtFromRequest: ExtractJwt.fromExtractors([
        (req: Request) => {
          // 👇 change 'accessToken' to match your cookie name
          console.log(req?.cookies?.accessToken,"d")
          return req?.cookies?.accessToken || null;
        },
      ]),
      ignoreExpiration: false,
      secretOrKey: jwtSecret,
    })
    // use this if you are passing the access token directly
      // jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      // ignoreExpiration: false,
      // secretOrKey: jwtSecret,
    // });
  }
//  this is just like req.user = { userId: payload.userId,role:payload.role}
  async validate(payload: any) {
    return { userId: payload.userId,role:payload.role};
  }

}