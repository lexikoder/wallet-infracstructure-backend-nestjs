import { CanActivate, ExecutionContext, ForbiddenException, Injectable } from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import { ROLES_KEY } from "../decorators/roles.decorators";
import { UserRole } from "src/common/constant";
import { PATH_METADATA } from '@nestjs/common/constants';

@Injectable()
export class RolesGuard implements CanActivate{

     constructor (private reflector: Reflector){
     

     }

     canActivate(context:ExecutionContext): boolean {

        const requiredRoles = this.reflector.getAllAndOverride<UserRole[]>(
               ROLES_KEY, [
                context.getHandler(),
                context.getClass()
               ]
            ) 
        
        if(!requiredRoles){
            return true
        }

        const req = context.switchToHttp().getRequest()   
        const user =req.user
      
        if(!user){
            throw new ForbiddenException("User not authenticated")
        }

        const hasRequiredRole = requiredRoles.some(role => user.role === role)

        if(!hasRequiredRole){
            throw new ForbiddenException("insufficient permission")
        }
        return true
     
     }

}