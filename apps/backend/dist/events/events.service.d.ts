import { DataSource, Repository } from 'typeorm';
import { Event } from './event.entity';
export declare class EventsService {
    private readonly repo;
    private readonly dataSource;
    constructor(repo: Repository<Event>, dataSource: DataSource);
    findAll(): Promise<Event[]>;
    findOne(id: string): Promise<Event>;
    create(data: Pick<Event, 'name' | 'region' | 'category' | 'maxPairRating'>): Promise<Event>;
    remove(id: string): Promise<{
        success: boolean;
        message: string;
        id: string;
    }>;
}
