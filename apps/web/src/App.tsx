import { Button } from "@repo/ui/button";
import "./App.css";

export function App() {
  return (
    <main className="app">
      <h1>Web</h1>
      <p>
        Vite + React + TanStack Query. The typed API client lives in{" "}
        <code>api/</code> (run <code>pnpm codegen</code> to regenerate it from
        the NestJS OpenAPI spec).
      </p>
      <p>
        Edit <code>src/App.tsx</code> and save to see changes instantly.
      </p>
      <Button appName="web">Open alert</Button>
    </main>
  );
}
