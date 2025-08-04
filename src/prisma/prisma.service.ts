import { Injectable, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { PrismaClient } from '../../generated/prisma';

// using extends PrismaClient allows you to have access to all prisma methods and models 
// @Injectable()
// export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {

//     async onModuleInit() {
//         // await this.$connect()
//     // try{
//     await this.$connect();
//     // }catch(e){
//     //     // process.exit(1);
//     // }
 
//     }  

//     async onModuleDestroy() {
//         await this.$disconnect() 
//     }
// } 


// this also works 
@Injectable()
export class PrismaService implements OnModuleInit, OnModuleDestroy {
    // note: this is a third party service thats why it can also be done like this without extending it. any of the inbuilt nestjs librarys shouldnt be instantiated by you 
  private readonly _prisma = new PrismaClient();

  async onModuleInit() {
    await this._prisma.$connect();
  }

  async onModuleDestroy() {
    await this._prisma.$disconnect();
  }

//   this  allows you to have access to all prisma methods and models
  get prisma() {
    return this._prisma;
  }

  
}
