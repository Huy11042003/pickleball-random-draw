"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.DrawsModule = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const draw_pair_entity_1 = require("./draw-pair.entity");
const participant_entity_1 = require("../participants/participant.entity");
const event_entity_1 = require("../events/event.entity");
const draws_controller_1 = require("./draws.controller");
const draws_service_1 = require("./draws.service");
let DrawsModule = class DrawsModule {
};
exports.DrawsModule = DrawsModule;
exports.DrawsModule = DrawsModule = __decorate([
    (0, common_1.Module)({ imports: [typeorm_1.TypeOrmModule.forFeature([draw_pair_entity_1.DrawPair, participant_entity_1.Participant, event_entity_1.Event])], controllers: [draws_controller_1.DrawsController], providers: [draws_service_1.DrawsService] })
], DrawsModule);
//# sourceMappingURL=draws.module.js.map