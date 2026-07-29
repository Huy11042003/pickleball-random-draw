import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { DrawPair } from '../draws/draw-pair.entity';
import { Participant } from '../participants/participant.entity';
import { Event } from './event.entity';

@Injectable()
export class EventsService {
  constructor(
    @InjectRepository(Event)
    private readonly repo: Repository<Event>,
    private readonly dataSource: DataSource,
  ) {}

  findAll() {
    return this.repo.find({ order: { createdAt: 'DESC' } });
  }

  async findOne(id: string) {
    const event = await this.repo.findOne({ where: { id } });
    if (!event) {
      throw new NotFoundException('Không tìm thấy đợt bốc thăm');
    }
    return event;
  }

  create(data: Pick<Event, 'name' | 'region' | 'category' | 'maxPairRating'>) {
    return this.repo.save(this.repo.create(data));
  }

  async remove(id: string) {
    await this.findOne(id);

    await this.dataSource.transaction(async (manager) => {
      await manager.delete(DrawPair, { eventId: id });
      await manager.delete(Participant, { eventId: id });
      await manager.delete(Event, { id });
    });

    return {
      success: true,
      message: 'Đã xóa đợt bốc thăm',
      id,
    };
  }
}
