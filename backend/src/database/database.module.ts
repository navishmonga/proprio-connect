import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { ConfigModule, ConfigService } from '@nestjs/config';

@Module({
  imports: [
    MongooseModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: async (configService: ConfigService) => ({
        uri: configService.get<string>('database.uri'),
        dbName: configService.get<string>('database.dbName') || 'propio-connect',
        retryWrites: true,
        w: 'majority',
        serverSelectionTimeoutMS: 10000,
        connectionFactory: (connection) => {
          connection.on('connected', () => {
            console.log('✅ MongoDB connection established');
          });
          connection.on('error', (error: any) => {
            console.error('❌ MongoDB connection error:', error.message || error);
          });
          connection.on('disconnected', () => {
            console.warn('⚠️ MongoDB connection lost. Attempting reconnection...');
          });
          return connection;
        },
      }),

      inject: [ConfigService],
    }),
  ],
})
export class DatabaseModule {}

