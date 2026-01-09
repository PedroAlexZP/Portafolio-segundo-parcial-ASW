export declare const PostulacionPatterns: {
    readonly create: "postulacion.create";
    readonly findAll: "postulacion.find-all";
    readonly findOne: "postulacion.find-one";
    readonly update: "postulacion.update";
    readonly remove: "postulacion.remove";
};
export type PostulacionPattern = (typeof PostulacionPatterns)[keyof typeof PostulacionPatterns];
