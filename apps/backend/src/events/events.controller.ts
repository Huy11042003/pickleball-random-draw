import { Body, Controller, Delete, Get, Param, Post } from '@nestjs/common';
import { IsIn, IsNumber, IsOptional, IsString } from 'class-validator';
import { EventsService } from './events.service';

class CreateEventDto {
  @IsString()
  name: string;

  @IsString()
  @IsIn(['HCM', 'Hà Nội', 'Đà Nẵng'])
  region: string;

  @IsString()
  @IsIn(['Nam-Nam', 'Nam-Nữ', 'Nữ-Nữ'])
  category: string;

  @IsOptional()
  @IsNumber()
  maxPairRating?: number;
}

@Controller('events')
export class EventsController {
  constructor(private readonly service: EventsService) {}

  @Get()
  all() {
    return this.service.findAll();
  }

  @Get(':id')
  one(@Param('id') id: string) {
    return this.service.findOne(id);
  }

  @Post()
  create(@Body() dto: CreateEventDto) {
    return this.service.create({
      ...dto,
      maxPairRating: dto.maxPairRating ?? 5.3,
    });
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.service.remove(id);
  }
}
