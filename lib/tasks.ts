export interface Task {
  readonly id: number;
  title: string;
  done: boolean;
}

/**
 * Almacén de tareas en memoria.
 *
 * Soporta: listar, crear, obtener por id, completar por id y borrar por id.
 */
export class TaskStore {
  // Map preserva el orden de inserción, así que `list()` mantiene el orden de alta.
  private tasks = new Map<number, Task>();
  private nextId = 1;

  list(): Task[] {
    return [...this.tasks.values()];
  }

  add(title: string): Task {
    const clean = title.trim();
    if (!clean) {
      throw new Error("El título de la tarea no puede estar vacío");
    }
    const task: Task = { id: this.nextId++, title: clean, done: false };
    this.tasks.set(task.id, task);
    return task;
  }

  get(id: number): Task | undefined {
    return this.tasks.get(id);
  }

  complete(id: number): Task | undefined {
    const task = this.tasks.get(id);
    if (!task) {
      return undefined;
    }
    task.done = true;
    return task;
  }

  remove(id: number): boolean {
    return this.tasks.delete(id);
  }
}

/**
 * Instancia única que comparten las route handlers de la app.
 * (En dev, el estado vive mientras corre el servidor — suficiente para el demo.)
 */
export const store = new TaskStore();

// Datos de ejemplo para el demo.
for (const title of ["Aprender plan mode", "Crear un slash command"]) {
  store.add(title);
}
