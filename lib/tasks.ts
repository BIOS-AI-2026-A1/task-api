export interface Task {
  id: number;
  title: string;
  done: boolean;
}

/**
 * Almacén de tareas en memoria.
 *
 * Soporta: listar, crear, obtener por id y borrar por id.
 */
export class TaskStore {
  private tasks: Task[] = [];
  private nextId = 1;

  list(): Task[] {
    return [...this.tasks];
  }

  add(title: string): Task {
    const clean = title.trim();
    if (!clean) {
      throw new Error("El título de la tarea no puede estar vacío");
    }
    const task: Task = { id: this.nextId++, title: clean, done: false };
    this.tasks.push(task);
    return task;
  }

  get(id: number): Task | undefined {
    const i = this.indexOf(id);
    return i === -1 ? undefined : this.tasks[i];
  }

  remove(id: number): boolean {
    const i = this.indexOf(id);
    if (i === -1) {
      return false;
    }
    this.tasks.splice(i, 1);
    return true;
  }

  // Único lugar que define "ubicar una tarea por id".
  private indexOf(id: number): number {
    return this.tasks.findIndex((t) => t.id === id);
  }
}

/**
 * Instancia única que comparten las route handlers de la app.
 * (En dev, el estado vive mientras corre el servidor — suficiente para el demo.)
 */
export const store = new TaskStore();
store.add("Aprender plan mode");
store.add("Crear un slash command");
