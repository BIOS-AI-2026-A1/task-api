export default function Home() {
  return (
    <main>
      <h1>task-api</h1>
      <p>Mini API de tareas en Next.js. Proyecto-demo de S4.2.</p>
      <h2>Endpoints</h2>
      <ul>
        <li>
          <code>GET /tasks</code> — lista todas las tareas
        </li>
        <li>
          <code>POST /tasks</code> — crea una tarea (body <code>{`{ "title": "..." }`}</code>)
        </li>
        <li>
          <code>PATCH /tasks/:id/complete</code> — marca una tarea como completada (200 con la
          tarea, 404 si no existe)
        </li>
        <li>
          <code>DELETE /tasks/:id</code> — borra una tarea (204 si existía, 404 si no)
        </li>
      </ul>
    </main>
  );
}
