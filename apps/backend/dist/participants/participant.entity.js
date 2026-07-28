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
exports.Participant = void 0;
const typeorm_1 = require("typeorm");
const event_entity_1 = require("../events/event.entity");
const seed_group_enum_1 = require("../enums/seed-group.enum");
let Participant = class Participant {
    id;
    eventId;
    event;
    code;
    fullName;
    phone;
    rating;
    seedGroup;
    drawn;
    // Chỉ backend được đọc trường này. Các truy vấn thông thường và API danh sách
    // sẽ không trả mã cặp bí mật ra frontend.
    fixedPairCode;
};
exports.Participant = Participant;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)('uuid'),
    __metadata("design:type", String)
], Participant.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)(),
    __metadata("design:type", String)
], Participant.prototype, "eventId", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => event_entity_1.Event, (event) => event.participants, {
        onDelete: 'CASCADE',
    }),
    (0, typeorm_1.JoinColumn)({ name: 'eventId' }),
    __metadata("design:type", event_entity_1.Event)
], Participant.prototype, "event", void 0);
__decorate([
    (0, typeorm_1.Column)(),
    __metadata("design:type", String)
], Participant.prototype, "code", void 0);
__decorate([
    (0, typeorm_1.Column)(),
    __metadata("design:type", String)
], Participant.prototype, "fullName", void 0);
__decorate([
    (0, typeorm_1.Column)({ nullable: true }),
    __metadata("design:type", String)
], Participant.prototype, "phone", void 0);
__decorate([
    (0, typeorm_1.Column)('numeric', {
        precision: 4,
        scale: 2,
    }),
    __metadata("design:type", Number)
], Participant.prototype, "rating", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'enum',
        enum: seed_group_enum_1.SeedGroup,
    }),
    __metadata("design:type", String)
], Participant.prototype, "seedGroup", void 0);
__decorate([
    (0, typeorm_1.Column)({ default: false }),
    __metadata("design:type", Boolean)
], Participant.prototype, "drawn", void 0);
__decorate([
    (0, typeorm_1.Column)({
        nullable: true,
        select: false,
    }),
    __metadata("design:type", String)
], Participant.prototype, "fixedPairCode", void 0);
exports.Participant = Participant = __decorate([
    (0, typeorm_1.Entity)('participants'),
    (0, typeorm_1.Index)(['eventId', 'code'], { unique: true })
], Participant);
//# sourceMappingURL=participant.entity.js.map