import { Controller, Get, Param, Post } from '@nestjs/common';
import { DrawsService } from './draws.service';
@Controller('events/:eventId/draws')
export class DrawsController {
  constructor(private readonly service: DrawsService) {}
  @Get() list(@Param('eventId') eventId: string) { return this.service.list(eventId); }
  @Post('next') next(@Param('eventId') eventId: string) { return this.service.next(eventId); }
  @Post('reset') reset(@Param('eventId') eventId: string) { return this.service.reset(eventId); }
}
