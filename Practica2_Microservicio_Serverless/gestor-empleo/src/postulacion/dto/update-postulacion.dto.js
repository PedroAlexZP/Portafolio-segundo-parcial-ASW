"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.UpdatePostulacionDto = void 0;
const mapped_types_1 = require("@nestjs/mapped-types");
const create_postulacion_dto_1 = require("./create-postulacion.dto");
class UpdatePostulacionDto extends (0, mapped_types_1.PartialType)(create_postulacion_dto_1.CreatePostulacionDto) {
}
exports.UpdatePostulacionDto = UpdatePostulacionDto;
//# sourceMappingURL=update-postulacion.dto.js.map