export const ServicioPatterns = {
  create: 'servicio.create',
  findAll: 'servicio.find-all',
  findOne: 'servicio.find-one',
  update: 'servicio.update',
  remove: 'servicio.remove',
  findByTrabajador: 'servicio.find-by-trabajador',
} as const;

export type ServicioPattern = (typeof ServicioPatterns)[keyof typeof ServicioPatterns];
