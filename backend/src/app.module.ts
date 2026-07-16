import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from './auth/auth.module';
import { CustomerModule } from './customer/customer.module';
import { ManagerModule } from './manager/manager.module';
import { RiderModule } from './rider/rider.module';
import { AdminModule } from './admin/admin.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: process.env.DB_HOST ?? 'localhost',
      port: Number(process.env.DB_PORT ?? 5432),
      username: process.env.DB_USERNAME ?? 'postgres',
      password: process.env.DB_PASSWORD ?? '123456',
      database: process.env.DB_DATABASE ?? 'ecommerce',
      autoLoadEntities: true,
      synchronize: process.env.DB_SYNC !== 'false',
    }),
    AuthModule,
    CustomerModule,
    ManagerModule,
    RiderModule,
    AdminModule,
  ],
})
export class AppModule {}
