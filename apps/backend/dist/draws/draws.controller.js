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
exports.DrawsController = void 0;
const common_1 = require("@nestjs/common");
const draws_service_1 = require("./draws.service");
let DrawsController = class DrawsController {
    service;
    constructor(service) {
        this.service = service;
    }
    list(eventId) { return this.service.list(eventId); }
    next(eventId) { return this.service.next(eventId); }
    reset(eventId) { return this.service.reset(eventId); }
};
exports.DrawsController = DrawsController;
__decorate([
    (0, common_1.Get)(),
    __param(0, (0, common_1.Param)('eventId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], DrawsController.prototype, "list", null);
__decorate([
    (0, common_1.Post)('next'),
    __param(0, (0, common_1.Param)('eventId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], DrawsController.prototype, "next", null);
__decorate([
    (0, common_1.Post)('reset'),
    __param(0, (0, common_1.Param)('eventId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], DrawsController.prototype, "reset", null);
exports.DrawsController = DrawsController = __decorate([
    (0, common_1.Controller)('events/:eventId/draws'),
    __metadata("design:paramtypes", [draws_service_1.DrawsService])
], DrawsController);
//# sourceMappingURL=draws.controller.js.map