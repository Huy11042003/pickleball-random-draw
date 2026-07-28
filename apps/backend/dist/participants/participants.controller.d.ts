import { ParticipantsService } from './participants.service';
export declare class ParticipantsController {
    private readonly service;
    constructor(service: ParticipantsService);
    list(eventId: string): Promise<import("./participant.entity").Participant[]>;
    upload(eventId: string, file: Express.Multer.File): Promise<{
        total: number;
        groupA: number;
        groupB: number;
        fixedPairs: number;
    }>;
}
