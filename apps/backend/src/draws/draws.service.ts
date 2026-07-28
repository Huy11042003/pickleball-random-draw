import {
  BadRequestException,
  Injectable,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import {
  DataSource,
  EntityManager,
  Repository,
} from 'typeorm';
import { randomInt } from 'crypto';

import { DrawPair } from './draw-pair.entity';
import { Participant } from '../participants/participant.entity';
import { Event } from '../events/event.entity';
import { SeedGroup } from '../enums/seed-group.enum';

@Injectable()
export class DrawsService {
  constructor(
    @InjectRepository(DrawPair)
    private readonly pairRepo: Repository<DrawPair>,
    @InjectRepository(Participant)
    private readonly participantRepo: Repository<Participant>,
    @InjectRepository(Event)
    private readonly eventRepo: Repository<Event>,
    private readonly dataSource: DataSource,
  ) {}

  async list(eventId: string) {
    const pairs = await this.pairRepo.find({
      where: { eventId },
      relations: {
        participantA: true,
        participantB: true,
      },
      order: { sequence: 'ASC' },
    });

    // Chỉ trả dữ liệu công khai. Không có field nào cho biết cặp cố định.
    return pairs.map((pair) => ({
      id: pair.id,
      eventId: pair.eventId,
      sequence: pair.sequence,
      totalRating: Number(pair.totalRating),
      createdAt: pair.createdAt,
      participantA: this.toPublicParticipant(
        pair.participantA,
      ),
      participantB: this.toPublicParticipant(
        pair.participantB,
      ),
    }));
  }

  async reset(eventId: string) {
    await this.dataSource.transaction(async (manager) => {
      await manager.delete(DrawPair, { eventId });
      await manager.update(
        Participant,
        { eventId },
        { drawn: false },
      );
    });

    return { success: true };
  }

  async next(eventId: string) {
    return this.dataSource.transaction(async (manager) => {
      const event = await manager.findOne(Event, {
        where: { id: eventId },
        lock: { mode: 'pessimistic_write' },
      });

      if (!event) {
        throw new BadRequestException(
          'Không tìm thấy đợt bốc thăm',
        );
      }

      // fixedPairCode có select:false nên chỉ truy vấn nội bộ này mới chủ động lấy ra.
      const groupA = await this.findRemainingParticipants(
        manager,
        eventId,
        SeedGroup.A,
      );
      const groupB = await this.findRemainingParticipants(
        manager,
        eventId,
        SeedGroup.B,
      );

      if (!groupA.length && !groupB.length) {
        throw new BadRequestException('Đã bốc thăm hết');
      }

      if (groupA.length !== groupB.length) {
        throw new BadRequestException(
          'Số lượng còn lại của A và B không cân bằng',
        );
      }

      const maxPairRating = Number(event.maxPairRating);
      const possiblePairs = this.getPossiblePairs(
        groupA,
        groupB,
        maxPairRating,
      ).filter(([participantA, participantB]) =>
        this.hasPerfectMatching(
          groupA.filter(
            (participant) =>
              participant.id !== participantA.id,
          ),
          groupB.filter(
            (participant) =>
              participant.id !== participantB.id,
          ),
          maxPairRating,
        ),
      );

      if (!possiblePairs.length) {
        throw new BadRequestException(
          'Không thể tạo toàn bộ cặp hợp lệ. Hãy kiểm tra điểm trình hoặc cấu hình cặp.',
        );
      }

      // Với cặp bí mật, getPossiblePairs chỉ tạo đúng lựa chọn đã cấu hình.
      // Cặp thường vẫn được lấy ngẫu nhiên như trước.
      const [participantA, participantB] =
        possiblePairs[randomInt(possiblePairs.length)];

      participantA.drawn = true;
      participantB.drawn = true;
      await manager.save(Participant, [
        participantA,
        participantB,
      ]);

      const sequence =
        (await manager.count(DrawPair, {
          where: { eventId },
        })) + 1;

      const savedPair = await manager.save(
        DrawPair,
        manager.create(DrawPair, {
          eventId,
          participantAId: participantA.id,
          participantBId: participantB.id,
          totalRating: this.roundRating(
              Number(participantA.rating) +
              Number(participantB.rating),
          ),
          sequence,
          participantA,
          participantB,
        }),
      );

      // Response của lượt quay cũng không chứa fixedPairCode.
      return {
        id: savedPair.id,
        eventId: savedPair.eventId,
        sequence: savedPair.sequence,
        totalRating: Number(savedPair.totalRating),
        createdAt: savedPair.createdAt,
        participantA:
          this.toPublicParticipant(participantA),
        participantB:
          this.toPublicParticipant(participantB),
      };
    });
  }

  private async findRemainingParticipants(
    manager: EntityManager,
    eventId: string,
    seedGroup: SeedGroup,
  ) {
    return manager
      .getRepository(Participant)
      .createQueryBuilder('participant')
      .addSelect('participant.fixedPairCode')
      .where('participant.eventId = :eventId', {
        eventId,
      })
      .andWhere('participant.seedGroup = :seedGroup', {
        seedGroup,
      })
      .andWhere('participant.drawn = false')
      .setLock('pessimistic_write')
      .getMany();
  }

  private getPossiblePairs(
    groupA: Participant[],
    groupB: Participant[],
    maxPairRating: number,
  ): Array<[Participant, Participant]> {
    const result: Array<[Participant, Participant]> = [];

    for (const participantA of groupA) {
      for (const participantB of groupB) {
        if (
          !this.canPair(
            participantA,
            participantB,
            maxPairRating,
          )
        ) {
          continue;
        }

        result.push([participantA, participantB]);
      }
    }

    return result;
  }

  private canPair(
    participantA: Participant,
    participantB: Participant,
    maxPairRating: number,
  ) {
    if (
      Number(participantA.rating) +
        Number(participantB.rating) >
      maxPairRating
    ) {
      return false;
    }

    const fixedCodeA = participantA.fixedPairCode;
    const fixedCodeB = participantB.fixedPairCode;

    // Một trong hai đã được cấu hình thì cả hai phải có cùng mã bí mật.
    if (fixedCodeA || fixedCodeB) {
      return Boolean(
        fixedCodeA &&
          fixedCodeB &&
          fixedCodeA === fixedCodeB,
      );
    }

    return true;
  }

  private hasPerfectMatching(
    groupA: Participant[],
    groupB: Participant[],
    maxPairRating: number,
  ): boolean {
    if (groupA.length !== groupB.length) {
      return false;
    }

    const usedB = new Set<string>();
    const sortedA = [...groupA].sort((left, right) => {
      // Xử lý các cặp cố định trước để giảm nhánh tìm kiếm.
      const fixedDifference =
        Number(Boolean(right.fixedPairCode)) -
        Number(Boolean(left.fixedPairCode));

      if (fixedDifference !== 0) {
        return fixedDifference;
      }

      return Number(right.rating) - Number(left.rating);
    });

    const search = (index: number): boolean => {
      if (index === sortedA.length) {
        return true;
      }

      const participantA = sortedA[index];
      const candidates = groupB.filter(
        (participantB) =>
          !usedB.has(participantB.id) &&
          this.canPair(
            participantA,
            participantB,
            maxPairRating,
          ),
      );

      for (const participantB of candidates) {
        usedB.add(participantB.id);

        if (search(index + 1)) {
          return true;
        }

        usedB.delete(participantB.id);
      }

      return false;
    };

    return search(0);
  }

  private toPublicParticipant(
    participant: Participant,
  ) {
    return {
      id: participant.id,
      eventId: participant.eventId,
      code: participant.code,
      fullName: participant.fullName,
      phone: participant.phone,
      rating: Number(participant.rating),
      seedGroup: participant.seedGroup,
      drawn: participant.drawn,
    };
  }
  private roundRating(value: number): number {
    return Math.round((value + Number.EPSILON) * 100) / 100;
  }
}
