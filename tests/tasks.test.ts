import { describe, it, expect, beforeEach } from "vitest";
import { TaskStore } from "../lib/tasks";

describe("TaskStore", () => {
  let store: TaskStore;

  beforeEach(() => {
    store = new TaskStore();
  });

  it("arranca vacío", () => {
    expect(store.list()).toEqual([]);
  });

  it("crea una tarea con id incremental", () => {
    const a = store.add("uno");
    const b = store.add("dos");
    expect(a.id).toBe(1);
    expect(b.id).toBe(2);
    expect(store.list()).toHaveLength(2);
  });

  it("rechaza títulos vacíos", () => {
    expect(() => store.add("   ")).toThrow();
  });

  it("obtiene una tarea por id", () => {
    const a = store.add("uno");
    expect(store.get(a.id)?.title).toBe("uno");
    expect(store.get(999)).toBeUndefined();
  });

  it("completa una tarea existente y devuelve la tarea con done en true", () => {
    const a = store.add("uno");
    expect(a.done).toBe(false);
    const completed = store.complete(a.id);
    expect(completed?.done).toBe(true);
    expect(store.get(a.id)?.done).toBe(true);
  });

  it("devuelve undefined al completar un id inexistente (→ 404)", () => {
    expect(store.complete(999)).toBeUndefined();
  });

  it("completar es idempotente: dos veces deja done en true", () => {
    const a = store.add("uno");
    store.complete(a.id);
    expect(store.complete(a.id)?.done).toBe(true);
  });

  it("borra una tarea existente y devuelve true", () => {
    const a = store.add("uno");
    expect(store.remove(a.id)).toBe(true);
    expect(store.get(a.id)).toBeUndefined();
    expect(store.list()).toHaveLength(0);
  });

  it("devuelve false al borrar un id inexistente", () => {
    store.add("uno");
    expect(store.remove(999)).toBe(false);
    expect(store.list()).toHaveLength(1);
  });

  // El segundo `false` es justo lo que el route handler traduce a 404.
  it("borrar dos veces el mismo id: true la primera, false la segunda (→ 404)", () => {
    const a = store.add("uno");
    expect(store.remove(a.id)).toBe(true);
    expect(store.remove(a.id)).toBe(false);
  });
});
