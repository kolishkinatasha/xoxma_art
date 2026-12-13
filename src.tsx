import React, { useRef, useEffect } from "react";
import { createRoot } from "react-dom/client";
import { mount } from "./scene";
import "./style.css";
function App() {
  const host = useRef<HTMLDivElement>(null),
    scene = useRef<ReturnType<typeof mount>>(null);
  useEffect(() => {
    scene.current = mount(host.current!);
  }, []);
  return (
    <>
      <div ref={host} />
      <img src="/xm1.png" alt="Хохма" />
      <button
        className="full"
        aria-label="Полный экран"
        onClick={() =>
          document.fullscreenElement
            ? document.exitFullscreen()
            : document.documentElement.requestFullscreen?.()
        }
      >
        <svg viewBox="0 0 24 24">
          <path d="M3 9V3H9M15 3H21V9M21 15V21H15M9 21H3V15" />
        </svg>
      </button>
      <footer>
        <button onClick={() => scene.current?.turn()}>
          <svg viewBox="0 0 24 24">
            <path d="M8 7C-3 9 1 17 12 17S27 9 15 7M8 13L12 17L8 21" />
          </svg>
          Повернуть
        </button>
        <button className="in" onClick={() => scene.current?.focus()}>
          <svg viewBox="0 0 24 24">
            <circle cx="10" cy="10" r="7" />
            <path d="M15 15L22 22M6 10H14M10 6V14" />
          </svg>
          Приблизить
        </button>
        <button onClick={() => scene.current?.reset()}>
          <svg viewBox="0 0 24 24">
            <path d="M3 10A9 9 0 1 1 5 18M3 3V10H10" />
          </svg>
          Сбросить
        </button>
      </footer>
    </>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
