import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DrawPair } from './draw-pair.entity';
import { Participant } from '../participants/participant.entity';
import { Event } from '../events/event.entity';
import { DrawsController } from './draws.controller';
import { DrawsService } from './draws.service';
@Module({ imports: [TypeOrmModule.forFeature([DrawPair, Participant, Event])], controllers: [DrawsController], providers: [DrawsService] })
export class DrawsModule {}
