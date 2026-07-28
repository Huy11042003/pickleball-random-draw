import { DrawsService } from './draws.service';
export declare class DrawsController {
    private readonly service;
    constructor(service: DrawsService);
    list(eventId: string): Promise<import("./draw-pair.entity").DrawPair[]>;
    next(eventId: string): Promise<import("./draw-pair.entity").DrawPair>;
    reset(eventId: string): Promise<{
        success: boolean;
    }>;
}
