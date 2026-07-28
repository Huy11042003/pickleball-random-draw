import { EventsService } from './events.service';
declare class CreateEventDto {
    name: string;
    region: string;
    category: string;
    maxPairRating?: number;
}
export declare class EventsController {
    private readonly service;
    constructor(service: EventsService);
    all(): Promise<import("./event.entity").Event[]>;
    one(id: string): Promise<import("./event.entity").Event>;
    create(dto: CreateEventDto): Promise<import("./event.entity").Event>;
    remove(id: string): Promise<{
        success: boolean;
        message: string;
        id: string;
    }>;
}
export {};
