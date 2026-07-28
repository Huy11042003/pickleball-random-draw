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
Object.defineProperty(exports, "__esModule", { value: true });
exports.DrawPair = void 0;
const typeorm_1 = require("typeorm");
const event_entity_1 = require("../events/event.entity");
const participant_entity_1 = require("../participants/participant.entity");
let DrawPair = class DrawPair {
    id;
    eventId;
    event;
    participantAId;
    participantA;
    participantBId;
    participantB;
    totalRating;
    sequence;
    createdAt;
};
exports.DrawPair = DrawPair;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)('uuid'),
    __metadata("design:type", String)
], DrawPair.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)(),
    __metadata("design:type", String)
], DrawPair.prototype, "eventId", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => event_entity_1.Event, e => e.pairs, { onDelete: 'CASCADE' }),
    (0, typeorm_1.JoinColumn)({ name: 'eventId' }),
    __metadata("design:type", event_entity_1.Event)
], DrawPair.prototype, "event", void 0);
__decorate([
    (0, typeorm_1.Column)(),
    __metadata("design:type", String)
], DrawPair.prototype, "participantAId", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => participant_entity_1.Participant),
    (0, typeorm_1.JoinColumn)({ name: 'participantAId' }),
    __metadata("design:type", participant_entity_1.Participant)
], DrawPair.prototype, "participantA", void 0);
__decorate([
    (0, typeorm_1.Column)(),
    __metadata("design:type", String)
], DrawPair.prototype, "participantBId", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => participant_entity_1.Participant),
    (0, typeorm_1.JoinColumn)({ name: 'participantBId' }),
    __metadata("design:type", participant_entity_1.Participant)
], DrawPair.prototype, "participantB", void 0);
__decorate([
    (0, typeorm_1.Column)('numeric', { precision: 4, scale: 2 }),
    __metadata("design:type", Number)
], DrawPair.prototype, "totalRating", void 0);
__decorate([
    (0, typeorm_1.Column)(),
    __metadata("design:type", Number)
], DrawPair.prototype, "sequence", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)(),
    __metadata("design:type", Date)
], DrawPair.prototype, "createdAt", void 0);
exports.DrawPair = DrawPair = __decorate([
    (0, typeorm_1.Entity)('draw_pairs')
], DrawPair);
//# sourceMappingURL=draw-pair.entity.js.map