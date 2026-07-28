import { DataSource, Repository } from 'typeorm';
import { Participant } from './participant.entity';
import { EventsService } from '../events/events.service';
export declare class ParticipantsService {
    private readonly repo;
    private readonly events;
    private readonly dataSource;
    constructor(repo: Repository<Participant>, events: EventsService, dataSource: DataSource);
    importExcel(eventId: string, file: Express.Multer.File): Promise<{
        total: number;
        groupA: number;
        groupB: number;
        fixedPairs: number;
    }>;
    list(eventId: string): Promise<Participant[]>;
    private validateFixedPairs;
    private groupFixedParticipants;
}
