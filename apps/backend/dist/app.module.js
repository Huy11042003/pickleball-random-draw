"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppModule = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const typeorm_1 = require("@nestjs/typeorm");
const events_module_1 = require("./events/events.module");
const participants_module_1 = require("./participants/participants.module");
const draws_module_1 = require("./draws/draws.module");
let AppModule = class AppModule {
};
exports.AppModule = AppModule;
exports.AppModule = AppModule = __decorate([
    (0, common_1.Module)({
        imports: [
            config_1.ConfigModule.forRoot({ isGlobal: true }),
            typeorm_1.TypeOrmModule.forRootAsync({
                inject: [config_1.ConfigService],
                useFactory: (c) => ({
                    type: 'postgres',
                    host: c.get('DB_HOST', 'localhost'), port: Number(c.get('DB_PORT', 5432)),
                    username: c.get('DB_USER', 'postgres'), password: c.get('DB_PASSWORD', 'postgres'),
                    database: c.get('DB_NAME', 'pickleball_random_draw'), autoLoadEntities: true,
                    synchronize: true
                })
            }),
            events_module_1.EventsModule, participants_module_1.ParticipantsModule, draws_module_1.DrawsModule
        ]
    })
], AppModule);
//# sourceMappingURL=app.module.js.map