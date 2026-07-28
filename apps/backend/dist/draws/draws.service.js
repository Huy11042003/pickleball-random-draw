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
exports.DrawsService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const crypto_1 = require("crypto");
const draw_pair_entity_1 = require("./draw-pair.entity");
const participant_entity_1 = require("../participants/participant.entity");
const event_entity_1 = require("../events/event.entity");
const seed_group_enum_1 = require("../enums/seed-group.enum");
let DrawsService = class DrawsService {
    pairRepo;
    participantRepo;
    eventRepo;
    dataSource;
    constructor(pairRepo, participantRepo, eventRepo, dataSource) {
        this.pairRepo = pairRepo;
        this.participantRepo = participantRepo;
        this.eventRepo = eventRepo;
        this.dataSource = dataSource;
    }
    async list(eventId) {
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
            participantA: this.toPublicParticipant(pair.participantA),
            participantB: this.toPublicParticipant(pair.participantB),
        }));
    }
    async reset(eventId) {
        await this.dataSource.transaction(async (manager) => {
            await manager.delete(draw_pair_entity_1.DrawPair, { eventId });
            await manager.update(participant_entity_1.Participant, { eventId }, { drawn: false });
        });
        return { success: true };
    }
    async next(eventId) {
        return this.dataSource.transaction(async (manager) => {
            const event = await manager.findOne(event_entity_1.Event, {
                where: { id: eventId },
                lock: { mode: 'pessimistic_write' },
            });
            if (!event) {
                throw new common_1.BadRequestException('Không tìm thấy đợt bốc thăm');
            }
            // fixedPairCode có select:false nên chỉ truy vấn nội bộ này mới chủ động lấy ra.
            const groupA = await this.findRemainingParticipants(manager, eventId, seed_group_enum_1.SeedGroup.A);
            const groupB = await this.findRemainingParticipants(manager, eventId, seed_group_enum_1.SeedGroup.B);
            if (!groupA.length && !groupB.length) {
                throw new common_1.BadRequestException('Đã bốc thăm hết');
            }
            if (groupA.length !== groupB.length) {
                throw new common_1.BadRequestException('Số lượng còn lại của A và B không cân bằng');
            }
            const maxPairRating = Number(event.maxPairRating);
            const possiblePairs = this.getPossiblePairs(groupA, groupB, maxPairRating).filter(([participantA, participantB]) => this.hasPerfectMatching(groupA.filter((participant) => participant.id !== participantA.id), groupB.filter((participant) => participant.id !== participantB.id), maxPairRating));
            if (!possiblePairs.length) {
                throw new common_1.BadRequestException('Không thể tạo toàn bộ cặp hợp lệ. Hãy kiểm tra điểm trình hoặc cấu hình cặp.');
            }
            // Với cặp bí mật, getPossiblePairs chỉ tạo đúng lựa chọn đã cấu hình.
            // Cặp thường vẫn được lấy ngẫu nhiên như trước.
            const [participantA, participantB] = possiblePairs[(0, crypto_1.randomInt)(possiblePairs.length)];
            participantA.drawn = true;
            participantB.drawn = true;
            await manager.save(participant_entity_1.Participant, [
                participantA,
                participantB,
            ]);
            const sequence = (await manager.count(draw_pair_entity_1.DrawPair, {
                where: { eventId },
            })) + 1;
            const savedPair = await manager.save(draw_pair_entity_1.DrawPair, manager.create(draw_pair_entity_1.DrawPair, {
                eventId,
                participantAId: participantA.id,
                participantBId: participantB.id,
                totalRating: this.roundRating(Number(participantA.rating) +
                    Number(participantB.rating)),
                sequence,
                participantA,
                participantB,
            }));
            // Response của lượt quay cũng không chứa fixedPairCode.
            return {
                id: savedPair.id,
                eventId: savedPair.eventId,
                sequence: savedPair.sequence,
                totalRating: Number(savedPair.totalRating),
                createdAt: savedPair.createdAt,
                participantA: this.toPublicParticipant(participantA),
                participantB: this.toPublicParticipant(participantB),
            };
        });
    }
    async findRemainingParticipants(manager, eventId, seedGroup) {
        return manager
            .getRepository(participant_entity_1.Participant)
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
    getPossiblePairs(groupA, groupB, maxPairRating) {
        const result = [];
        for (const participantA of groupA) {
            for (const participantB of groupB) {
                if (!this.canPair(participantA, participantB, maxPairRating)) {
                    continue;
                }
                result.push([participantA, participantB]);
            }
        }
        return result;
    }
    canPair(participantA, participantB, maxPairRating) {
        if (Number(participantA.rating) +
            Number(participantB.rating) >
            maxPairRating) {
            return false;
        }
        const fixedCodeA = participantA.fixedPairCode;
        const fixedCodeB = participantB.fixedPairCode;
        // Một trong hai đã được cấu hình thì cả hai phải có cùng mã bí mật.
        if (fixedCodeA || fixedCodeB) {
            return Boolean(fixedCodeA &&
                fixedCodeB &&
                fixedCodeA === fixedCodeB);
        }
        return true;
    }
    hasPerfectMatching(groupA, groupB, maxPairRating) {
        if (groupA.length !== groupB.length) {
            return false;
        }
        const usedB = new Set();
        const sortedA = [...groupA].sort((left, right) => {
            // Xử lý các cặp cố định trước để giảm nhánh tìm kiếm.
            const fixedDifference = Number(Boolean(right.fixedPairCode)) -
                Number(Boolean(left.fixedPairCode));
            if (fixedDifference !== 0) {
                return fixedDifference;
            }
            return Number(right.rating) - Number(left.rating);
        });
        const search = (index) => {
            if (index === sortedA.length) {
                return true;
            }
            const participantA = sortedA[index];
            const candidates = groupB.filter((participantB) => !usedB.has(participantB.id) &&
                this.canPair(participantA, participantB, maxPairRating));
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
    toPublicParticipant(participant) {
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
    roundRating(value) {
        return Math.round((value + Number.EPSILON) * 100) / 100;
    }
};
exports.DrawsService = DrawsService;
exports.DrawsService = DrawsService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(draw_pair_entity_1.DrawPair)),
    __param(1, (0, typeorm_1.InjectRepository)(participant_entity_1.Participant)),
    __param(2, (0, typeorm_1.InjectRepository)(event_entity_1.Event)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.DataSource])
], DrawsService);
//# sourceMappingURL=draws.service.js.map