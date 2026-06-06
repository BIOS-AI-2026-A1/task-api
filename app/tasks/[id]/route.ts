import { NextResponse } from "next/server";
import { store } from "@/lib/tasks";

/**
 * Rutas de /tasks/:id.
 *
 *   DELETE /tasks/:id  → borra una tarea por id
 *                        204 si existía · 404 si no · 400 si el id es inválido
 */
// Handler DELETE: valida el id de la URL, intenta borrar la tarea del store
// y responde 204 si se borró, 404 si no existía o 400 si el id no es válido.
export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const taskId = Number(id);
  if (!Number.isInteger(taskId)) {
    return NextResponse.json({ error: "id inválido" }, { status: 400 });
  }

  const existed = store.remove(taskId);
  if (!existed) {
    return NextResponse.json({ error: "Tarea no encontrada" }, { status: 404 });
  }

  return new NextResponse(null, { status: 204 });
}
