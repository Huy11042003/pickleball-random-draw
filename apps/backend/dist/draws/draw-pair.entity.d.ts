import { Event } from '../events/event.entity';
import { Participant } from '../participants/participant.entity';
export declare class DrawPair {
    id: string;
    eventId: string;
    event: Event;
    participantAId: string;
    participantA: Participant;
    participantBId: string;
    participantB: Participant;
    totalRating: number;
    sequence: number;
    createdAt: Date;
}
