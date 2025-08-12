/* eslint-disable @typescript-eslint/require-await */
import { forwardRef, Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ConfigModule, ConfigType } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UserModule } from './user/user.module';
import databaseConfig from './auth/configs/database.config';
import { AuthModule } from './auth/auth.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule.forFeature(databaseConfig)],
      inject: [databaseConfig.KEY],
      useFactory: async (
        databaseConfigurations: ConfigType<typeof databaseConfig>,
      ) => {
        return {
          type: databaseConfigurations.database_type,
          host: databaseConfigurations.database_host,
          port: databaseConfigurations.database_port,
          username: databaseConfigurations.database_username,
          password: databaseConfigurations.database_password,
          database: databaseConfigurations.database_database,
          autoLoadEntities: databaseConfigurations.database_autoLoadEntities,
          synchronize: databaseConfigurations.database_synchronize,
        };
      },
    }),
    forwardRef(() => UserModule),
    forwardRef(() => AuthModule),
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
