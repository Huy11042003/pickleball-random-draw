import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { EventsModule } from './events/events.module';
import { ParticipantsModule } from './participants/participants.module';
import { DrawsModule } from './draws/draws.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (c: ConfigService) => ({
        type: 'postgres',
        host: c.get('DB_HOST', 'localhost'), port: Number(c.get('DB_PORT', 5432)),
        username: c.get('DB_USER', 'postgres'), password: c.get('DB_PASSWORD', 'postgres'),
        database: c.get('DB_NAME', 'pickleball_random_draw'), autoLoadEntities: true,
        synchronize: true
      })
    }),
    EventsModule, ParticipantsModule, DrawsModule
  ]
})
export class AppModule {}
