import { Participant } from '../participants/participant.entity';
import { DrawPair } from '../draws/draw-pair.entity';
export declare class Event {
    id: string;
    name: string;
    region: string;
    category: string;
    maxPairRating: number;
    status: string;
    createdAt: Date;
    participants: Participant[];
    pairs: DrawPair[];
}
