import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Participant } from './participant.entity';
import { ParticipantsController } from './participants.controller';
import { ParticipantsService } from './participants.service';
import { EventsModule } from '../events/events.module';
@Module({ imports: [TypeOrmModule.forFeature([Participant]), EventsModule], controllers: [ParticipantsController], providers: [ParticipantsService], exports: [TypeOrmModule] })
export class ParticipantsModule {}
