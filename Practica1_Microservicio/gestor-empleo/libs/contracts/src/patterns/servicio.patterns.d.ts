export declare const ServicioPatterns: {
    readonly create: "servicio.create";
    readonly findAll: "servicio.find-all";
    readonly findOne: "servicio.find-one";
    readonly update: "servicio.update";
    readonly remove: "servicio.remove";
    readonly findByTrabajador: "servicio.find-by-trabajador";
};
export type ServicioPattern = (typeof ServicioPatterns)[keyof typeof ServicioPatterns];
