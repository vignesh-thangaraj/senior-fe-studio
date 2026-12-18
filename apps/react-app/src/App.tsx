import { Suspense } from "react";
import { Navigate, NavLink, Route, Routes } from "react-router-dom";
import { SharedGridPage } from "./grid/SharedGridPage";
import { TOPIC_ROUTES } from "./topic-routes.generated";

export function App() {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "250px minmax(0, 1fr)", minHeight: "100vh" }}>
      <aside style={{ borderRight: "1px solid #1e293b", padding: "18px 14px", display: "grid", gap: 10, alignContent: "start" }}>
        <strong style={{ fontSize: 15 }}>Senior FE Studio · React</strong>
        <NavLink to="/grid">Shared Server Grid</NavLink>
        <div style={{ marginTop: 8, fontSize: 11, textTransform: "uppercase", color: "#64748b" }}>Published Topics</div>
        {TOPIC_ROUTES.length ? (
          TOPIC_ROUTES.map((t) => (
            <NavLink key={t.slug} to={`/topics/${t.slug}`} style={{ fontSize: 13 }}>
              {t.id} · {t.title}
            </NavLink>
          ))
        ) : (
          <span style={{ color: "#64748b", fontSize: 12 }}>No topics built yet.</span>
        )}
      </aside>
      <main style={{ padding: "22px 24px" }}>
        <Suspense fallback={<div style={{ color: "#94a3b8" }}>Loading topic lab...</div>}>
          <Routes>
            <Route path="/" element={<Navigate to="/grid" replace />} />
            <Route path="/grid" element={<SharedGridPage />} />
            {TOPIC_ROUTES.map(({ slug, Component }) => (
              <Route key={slug} path={`/topics/${slug}`} element={<Component />} />
            ))}
          </Routes>
        </Suspense>
      </main>
    </div>
  );
}
