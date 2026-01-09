export const UsuarioPatterns = {
  create: 'usuario.create',
  findByEmail: 'usuario.find-by-email',
  validateCredentials: 'usuario.validate-credentials',
  findById: 'usuario.find-by-id',
} as const;

export type UsuarioPattern =
  (typeof UsuarioPatterns)[keyof typeof UsuarioPatterns];
