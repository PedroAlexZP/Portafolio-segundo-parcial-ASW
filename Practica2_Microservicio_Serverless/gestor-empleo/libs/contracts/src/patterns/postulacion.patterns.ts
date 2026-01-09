export const PostulacionPatterns = {
  create: 'postulacion.create',
  findAll: 'postulacion.find-all',
  findOne: 'postulacion.find-one',
  update: 'postulacion.update',
  remove: 'postulacion.remove',
} as const;

export type PostulacionPattern =
  (typeof PostulacionPatterns)[keyof typeof PostulacionPatterns];
