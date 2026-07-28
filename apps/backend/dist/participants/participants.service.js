"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ParticipantsService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const XLSX = require("xlsx");
const participant_entity_1 = require("./participant.entity");
const events_service_1 = require("../events/events.service");
const seed_group_enum_1 = require("../enums/seed-group.enum");
const draw_pair_entity_1 = require("../draws/draw-pair.entity");
let ParticipantsService = class ParticipantsService {
    repo;
    events;
    dataSource;
    constructor(repo, events, dataSource) {
        this.repo = repo;
        this.events = events;
        this.dataSource = dataSource;
    }
    async importExcel(eventId, file) {
        if (!file) {
            throw new common_1.BadRequestException('Vui lòng chọn file Excel');
        }
        const event = await this.events.findOne(eventId);
        const workbook = XLSX.read(file.buffer, { type: 'buffer' });
        const sheet = workbook.Sheets[workbook.SheetNames[0]];
        const raw = XLSX.utils.sheet_to_json(sheet, { defval: '' });
        const rows = raw.map((row, index) => ({
            code: String(row['Mã VĐV'] ||
                row['Ma VDV'] ||
                row['code'] ||
                `VDV-${index + 1}`).trim(),
            fullName: String(row['Họ tên'] ||
                row['Ho ten'] ||
                row['fullName'] ||
                '').trim(),
            phone: String(row['Số điện thoại'] ||
                row['So dien thoai'] ||
                row['phone'] ||
                '').trim() || undefined,
            rating: Number(row['Điểm trình'] ||
                row['Diem trinh'] ||
                row['rating']),
            fixedPairCode: String(row['Mã cặp cố định'] ||
                row['Ma cap co dinh'] ||
                row['fixedPairCode'] ||
                '').trim() || undefined,
        }));
        if (!rows.length ||
            rows.some((row) => !row.fullName ||
                !row.code ||
                !Number.isFinite(row.rating))) {
            throw new common_1.BadRequestException('Excel phải có Mã VĐV, Họ tên và Điểm trình hợp lệ');
        }
        if (rows.length % 2 !== 0) {
            throw new common_1.BadRequestException('Số VĐV phải là số chẵn để chia đều Trình A/B');
        }
        const duplicateCodes = rows
            .map((row) => row.code)
            .filter((code, index, values) => values.indexOf(code) !== index);
        if (duplicateCodes.length) {
            throw new common_1.BadRequestException(`Mã VĐV bị trùng: ${[
                ...new Set(duplicateCodes),
            ].join(', ')}`);
        }
        const sorted = [...rows].sort((a, b) => b.rating - a.rating);
        const half = sorted.length / 2;
        const entities = sorted.map((row, index) => this.repo.create({
            eventId,
            code: row.code,
            fullName: row.fullName,
            phone: row.phone,
            rating: row.rating,
            seedGroup: index < half ? seed_group_enum_1.SeedGroup.A : seed_group_enum_1.SeedGroup.B,
            drawn: false,
            fixedPairCode: row.fixedPairCode,
        }));
        this.validateFixedPairs(entities, Number(event.maxPairRating));
        await this.dataSource.transaction(async (manager) => {
            // Phải xóa kết quả trước vì draw_pairs đang tham chiếu participants.
            await manager.delete(draw_pair_entity_1.DrawPair, { eventId });
            await manager.delete(participant_entity_1.Participant, { eventId });
            await manager.save(participant_entity_1.Participant, entities);
        });
        return {
            total: entities.length,
            groupA: half,
            groupB: half,
        };
    }
    async list(eventId) {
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
    validateFixedPairs(participants, maxPairRating) {
        const groups = new Map();
        for (const participant of participants) {
            if (!participant.fixedPairCode) {
                continue;
            }
            const members = groups.get(participant.fixedPairCode) ?? [];
            members.push(participant);
            groups.set(participant.fixedPairCode, members);
        }
        for (const [pairCode, members] of groups.entries()) {
            if (members.length !== 2) {
                throw new common_1.BadRequestException(`Mã cặp ${pairCode} phải xuất hiện đúng 2 lần`);
            }
            const participantA = members.find((member) => member.seedGroup === seed_group_enum_1.SeedGroup.A);
            const participantB = members.find((member) => member.seedGroup === seed_group_enum_1.SeedGroup.B);
            if (!participantA || !participantB) {
                throw new common_1.BadRequestException(`Cặp ${pairCode} phải gồm 1 VĐV Trình A và 1 VĐV Trình B`);
            }
            const totalRating = this.roundRating(Number(participantA.rating) +
                Number(participantB.rating));
            if (totalRating > maxPairRating) {
                throw new common_1.BadRequestException(`Cặp ${pairCode} có tổng trình ${totalRating}, vượt giới hạn ${maxPairRating}`);
            }
        }
    }
    roundRating(value) {
        return Math.round((value + Number.EPSILON) * 100) / 100;
    }
};
exports.ParticipantsService = ParticipantsService;
exports.ParticipantsService = ParticipantsService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(participant_entity_1.Participant)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        events_service_1.EventsService,
        typeorm_2.DataSource])
], ParticipantsService);
//# sourceMappingURL=participants.service.js.map