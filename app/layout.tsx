import type { ReactNode } from "react";

export const metadata = {
  title: "task-api",
  description: "Mini API de tareas — proyecto-demo S4.2",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="es">
      <body
        style={{
          fontFamily: "system-ui, sans-serif",
          maxWidth: "640px",
          margin: "40px auto",
          padding: "0 16px",
        }}
      >
        {children}
      </body>
    </html>
  );
}
