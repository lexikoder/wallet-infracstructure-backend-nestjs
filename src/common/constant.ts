import * as dotenv from 'dotenv';
dotenv.config();
let _acesstokenpiration:number=1
let _refreshtokenpiration:number=1
let _refreshtokenExpiredAt:number =1

if (process.env.NODE_ENV === "production"){
_acesstokenpiration = 15; //in minutes
_refreshtokenpiration= 1; //in days
_refreshtokenExpiredAt = Date.now() + _refreshtokenpiration * 24 * 60 * 60 * 1000
}
console.log(process.env.NODE_ENV,"tt")
if (process.env.NODE_ENV === "development"){
_acesstokenpiration = 15; //in minutes
_refreshtokenpiration= 15; //in minutes
_refreshtokenExpiredAt = Date.now() + _refreshtokenpiration  * 60 * 1000
}

export const acesstokenpiration = _acesstokenpiration; //in minutes
export const refreshtokenpiration= _refreshtokenpiration; //in days
export const refreshtokenExpiredAt = _refreshtokenExpiredAt

export enum UserRole {
  ADMIN = "ADMIN",
  USER = "USER"
}