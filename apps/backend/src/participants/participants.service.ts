import {
  BadRequestException,
  Injectable,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import {
  DataSource,
  Repository,
} from 'typeorm';
import * as XLSX from 'xlsx';

import { Participant } from './participant.entity';
import { EventsService } from '../events/events.service';
import { SeedGroup } from '../enums/seed-group.enum';
import { DrawPair } from '../draws/draw-pair.entity';

type ExcelRow = {
  code: string;
  fullName: string;
  phone?: string;
  rating: number;
  fixedPairCode?: string;
};

@Injectable()
export class ParticipantsService {
  constructor(
    @InjectRepository(Participant)
    private readonly repo: Repository<Participant>,
    private readonly events: EventsService,
    private readonly dataSource: DataSource,
  ) {}

  async importExcel(
    eventId: string,
    file: Express.Multer.File,
  ) {
    if (!file) {
      throw new BadRequestException('Vui lòng chọn file Excel');
    }

    const event = await this.events.findOne(eventId);
    const workbook = XLSX.read(file.buffer, { type: 'buffer' });
    const sheet = workbook.Sheets[workbook.SheetNames[0]];

    const raw = XLSX.utils.sheet_to_json<Record<string, unknown>>(
      sheet,
      { defval: '' },
    );

    const rows: ExcelRow[] = raw.map((row, index) => ({
      code: String(
        row['Mã VĐV'] ||
          row['Ma VDV'] ||
          row['code'] ||
          `VDV-${index + 1}`,
      ).trim(),
      fullName: String(
        row['Họ tên'] ||
          row['Ho ten'] ||
          row['fullName'] ||
          '',
      ).trim(),
      phone:
        String(
          row['Số điện thoại'] ||
            row['So dien thoai'] ||
            row['phone'] ||
            '',
        ).trim() || undefined,
      rating: Number(
        row['Điểm trình'] ||
          row['Diem trinh'] ||
          row['rating'],
      ),
      fixedPairCode:
        String(
          row['Mã cặp cố định'] ||
            row['Ma cap co dinh'] ||
            row['fixedPairCode'] ||
            '',
        ).trim() || undefined,
    }));

    if (
      !rows.length ||
      rows.some(
        (row) =>
          !row.fullName ||
          !row.code ||
          !Number.isFinite(row.rating),
      )
    ) {
      throw new BadRequestException(
        'Excel phải có Mã VĐV, Họ tên và Điểm trình hợp lệ',
      );
    }

    if (rows.length % 2 !== 0) {
      throw new BadRequestException(
        'Số VĐV phải là số chẵn để chia đều Trình A/B',
      );
    }

    const duplicateCodes = rows
      .map((row) => row.code)
      .filter(
        (code, index, values) =>
          values.indexOf(code) !== index,
      );

    if (duplicateCodes.length) {
      throw new BadRequestException(
        `Mã VĐV bị trùng: ${[
          ...new Set(duplicateCodes),
        ].join(', ')}`,
      );
    }

    const sorted = [...rows].sort(
      (a, b) => b.rating - a.rating,
    );
    const half = sorted.length / 2;

    const entities = sorted.map((row, index) =>
      this.repo.create({
        eventId,
        code: row.code,
        fullName: row.fullName,
        phone: row.phone,
        rating: row.rating,
        seedGroup:
          index < half ? SeedGroup.A : SeedGroup.B,
        drawn: false,
        fixedPairCode: row.fixedPairCode,
      }),
    );

    this.validateFixedPairs(
      entities,
      Number(event.maxPairRating),
    );

    await this.dataSource.transaction(async (manager) => {
      // Phải xóa kết quả trước vì draw_pairs đang tham chiếu participants.
      await manager.delete(DrawPair, { eventId });
      await manager.delete(Participant, { eventId });
      await manager.save(Participant, entities);
    });

    return {
      total: entities.length,
      groupA: half,
      groupB: half,
    };
  }

  async list(eventId: string) {
    const participants = await this.repo.find({
      where: { eventId },
      order: {
        seedGroup: 'ASC',
        rating: 'DESC',
      },
    });

    // Trả DTO thủ công để chắc chắn không lộ fixedPairCode.
    return participants.map((participant) => ({
      id: participant.id,
      eventId: participant.eventId,
      code: participant.code,
      fullName: participant.fullName,
      phone: participant.phone,
      rating: Number(participant.rating),
      seedGroup: participant.seedGroup,
      drawn: participant.drawn,
    }));
  }

  private validateFixedPairs(
    participants: Participant[],
    maxPairRating: number,
  ) {
    const groups = new Map<string, Participant[]>();

    for (const participant of participants) {
      if (!participant.fixedPairCode) {
        continue;
      }

      const members =
        groups.get(participant.fixedPairCode) ?? [];
      members.push(participant);
      groups.set(participant.fixedPairCode, members);
    }

    for (const [pairCode, members] of groups.entries()) {
      if (members.length !== 2) {
        throw new BadRequestException(
          `Mã cặp ${pairCode} phải xuất hiện đúng 2 lần`,
        );
      }

      const participantA = members.find(
        (member) => member.seedGroup === SeedGroup.A,
      );
      const participantB = members.find(
        (member) => member.seedGroup === SeedGroup.B,
      );

      if (!participantA || !participantB) {
        throw new BadRequestException(
          `Cặp ${pairCode} phải gồm 1 VĐV Trình A và 1 VĐV Trình B`,
        );
      }

      const totalRating = this.roundRating(
        Number(participantA.rating) +
        Number(participantB.rating),
      );

      if (totalRating > maxPairRating) {
        throw new BadRequestException(
          `Cặp ${pairCode} có tổng trình ${totalRating}, vượt giới hạn ${maxPairRating}`,
        );
      }
    }
  }
  private roundRating(value: number): number {
    return Math.round((value + Number.EPSILON) * 100) / 100;
  }
}
