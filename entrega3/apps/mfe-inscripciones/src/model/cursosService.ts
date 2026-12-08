// MODELO · Servicio del dominio "inscripciones": habla con el BFF y devuelve datos tipados.
import { llamarBff } from "@portal/ui";

export interface Curso {
  id: string;
  nombre: string;
  sede: string;
  nivel: "Iniciación" | "Intermedio" | "Avanzado";
  horario: string;
  cupos: number;
  inscrito: boolean;
}

export interface RespuestaInscripcion {
  cursoId: string;
  curso: string;
  cuposRestantes: number;
}

export interface CursosService {
  listar(): Promise<Curso[]>;
  inscribir(cursoId: string): Promise<RespuestaInscripcion>;
}

export const cursosService: CursosService = {
  listar: () => llamarBff("/api/cursos"),
  inscribir: (cursoId) => llamarBff("/api/inscripciones", { method: "POST", body: { cursoId } }),
};
