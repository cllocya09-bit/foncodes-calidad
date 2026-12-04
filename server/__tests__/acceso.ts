import type { Express } from 'express';
import request from 'supertest';
import type { Rol } from '../../src/gestion/types';
import { AuthService } from '../auth';
import type { Repo } from '../repo';

export const CLAVE_PRUEBA = 'Clave-de-prueba-123';
export type Agente = ReturnType<typeof request.agent>;

/** Crea una cuenta con el rol indicado y devuelve un cliente que ya inició sesión (conserva la cookie). */
export async function agenteCon(app: Express, repo: Repo, rol: Rol = 'administrador'): Promise<Agente> {
  const usuario = `prueba_${rol}`;
  if (!(await repo.findUserByName(usuario))) await new AuthService(repo).crearUsuario(usuario, `Usuario de prueba (${rol})`, rol, CLAVE_PRUEBA);
  const agente = request.agent(app);
  await agente.post('/api/auth/login').send({ usuario, clave: CLAVE_PRUEBA }).expect(200);
  return agente;
}
