import { DataSource, Repository } from 'typeorm';
import { DrawPair } from './draw-pair.entity';
import { Participant } from '../participants/participant.entity';
import { Event } from '../events/event.entity';
export declare class DrawsService {
    private readonly pairRepo;
    private readonly participantRepo;
    private readonly eventRepo;
    private readonly dataSource;
    constructor(pairRepo: Repository<DrawPair>, participantRepo: Repository<Participant>, eventRepo: Repository<Event>, dataSource: DataSource);
    list(eventId: string): Promise<DrawPair[]>;
    reset(eventId: string): Promise<{
        success: boolean;
    }>;
    next(eventId: string): Promise<DrawPair>;
    private hasPerfectMatching;
}
