import { Event } from '../events/event.entity';
import { SeedGroup } from '../enums/seed-group.enum';
export declare class Participant {
    id: string;
    eventId: string;
    event: Event;
    code: string;
    fullName: string;
    phone?: string;
    rating: number;
    seedGroup: SeedGroup;
    drawn: boolean;
}
