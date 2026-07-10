import { NextResponse } from "next/server";
import { store } from "@/lib/tasks";

/**
 * Ruta de /tasks/:id/complete.
 *
 *   PATCH /tasks/:id/complete  → marca una tarea como completada
 *                                200 con la tarea actualizada · 404 si no existe
 *                                · 400 si el id es inválido
 */
// Handler PATCH: valida el id de la URL, marca la tarea como completada en el
// store y responde 200 con la tarea, 404 si no existía o 400 si el id no es válido.
export async function PATCH(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const taskId = Number(id);
  if (!Number.isInteger(taskId)) {
    return NextResponse.json({ error: "id inválido" }, { status: 400 });
  }

  const task = store.complete(taskId);
  if (!task) {
    return NextResponse.json({ error: "Tarea no encontrada" }, { status: 404 });
  }

  return NextResponse.json(task);
}
