import { describe, it, expect } from "vitest";
import { DELETE } from "@/app/tasks/[id]/route";
import { PATCH } from "@/app/tasks/[id]/complete/route";
import { store } from "@/lib/tasks";

// Tests del route handler DELETE /tasks/:id: cubren la traducción de cada caso
// a su status code. Operan sobre el `store` singleton (ya viene sembrado), así
// que cada test crea o elige su propio id en vez de asumir un store vacío.

const req = new Request("http://test/tasks/x");
const params = (id: string) => ({ params: Promise.resolve({ id }) });

describe("DELETE /tasks/:id", () => {
  it("responde 400 cuando el id no es un entero válido", async () => {
    const res = await DELETE(req, params("abc"));
    expect(res.status).toBe(400);
    expect((await res.json()).error).toBeTruthy();
  });

  it("responde 400 cuando el id es decimal", async () => {
    const res = await DELETE(req, params("1.5"));
    expect(res.status).toBe(400);
  });

  it("responde 404 cuando la tarea no existe", async () => {
    const res = await DELETE(req, params("999999"));
    expect(res.status).toBe(404);
    expect((await res.json()).error).toBeTruthy();
  });

  it("responde 204 y borra la tarea cuando existe", async () => {
    const task = store.add("para borrar");
    const res = await DELETE(req, params(String(task.id)));
    expect(res.status).toBe(204);
    expect(store.get(task.id)).toBeUndefined();
  });
});

describe("PATCH /tasks/:id/complete", () => {
  it("responde 400 cuando el id no es un entero válido", async () => {
    const res = await PATCH(req, params("abc"));
    expect(res.status).toBe(400);
    expect((await res.json()).error).toBeTruthy();
  });

  it("responde 404 cuando la tarea no existe", async () => {
    const res = await PATCH(req, params("999999"));
    expect(res.status).toBe(404);
    expect((await res.json()).error).toBeTruthy();
  });

  it("responde 200 y marca la tarea como completada cuando existe", async () => {
    const task = store.add("para completar");
    const res = await PATCH(req, params(String(task.id)));
    expect(res.status).toBe(200);
    expect((await res.json()).done).toBe(true);
    expect(store.get(task.id)?.done).toBe(true);
  });
});
