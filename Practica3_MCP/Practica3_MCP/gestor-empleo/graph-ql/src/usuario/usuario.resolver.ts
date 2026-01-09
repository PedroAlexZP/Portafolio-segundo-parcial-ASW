import { Resolver, Query, Mutation, Args, InputType, Field } from '@nestjs/graphql';
import { UsuarioService } from './usuario.service';
import { Usuario } from './entities/usuario.entity';

@InputType()
class UsuarioInput {
  @Field()
  id_usuario: string;

  @Field()
  nombre: string;

  @Field()
  edad: number;

  @Field()
  correo: string;

  @Field()
  password: string;

  @Field()
  rol: string;
}

@Resolver(() => Usuario)
export class UsuarioResolver {
  constructor(private readonly usuarioService: UsuarioService) {}

  @Query(() => [Usuario])
  findAll() {
    return this.usuarioService.findAll();
  }

  @Query(() => Usuario, { nullable: true })
  findOne(@Args('id_usuario') id: string) {
    return this.usuarioService.findOne(id);
  }

  @Mutation(() => Usuario)
  create(@Args('usuario') usuario: UsuarioInput) {
    return this.usuarioService.create(usuario as Usuario);
  }

  @Mutation(() => Usuario, { nullable: true })
  update(@Args('id_usuario') id: string, @Args('usuario') usuario: UsuarioInput) {
    const existing = this.usuarioService.findOne(id);
    if (!existing) return undefined;
    Object.assign(existing, usuario);
    return this.usuarioService.update(id);
  }

  @Mutation(() => Boolean)
  remove(@Args('id_usuario') id: string) {
    return this.usuarioService.remove(id);
  }
}
