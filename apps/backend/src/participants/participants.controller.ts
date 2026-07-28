import { Controller, Get, Param, Post, UploadedFile, UseInterceptors } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ParticipantsService } from './participants.service';
@Controller('events/:eventId/participants')
export class ParticipantsController {
  constructor(private readonly service: ParticipantsService) {}
  @Get() list(@Param('eventId') eventId: string) { return this.service.list(eventId); }
  @Post('upload') @UseInterceptors(FileInterceptor('file', { limits: { fileSize: 5 * 1024 * 1024 } }))
  upload(@Param('eventId') eventId: string, @UploadedFile() file: Express.Multer.File) { return this.service.importExcel(eventId, file); }
}
