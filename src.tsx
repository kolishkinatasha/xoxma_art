import { mute } from "./receiver";
import React, { useRef, useEffect } from "react";
import { createRoot } from "react-dom/client";
import { mount } from "./scene";
import "./style.css";
function App() {
  const [floorMode, setFloorMode] = React.useState(false);
  const [silent, setSilent] = React.useState(false);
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
      <button
        className="effects"
        title={
          silent ? "Включить звуки телевизора" : "Отключить звуки телевизора"
        }
        aria-label="Звуки телевизора"
        aria-pressed={!silent}
        onClick={() => {
          mute(!silent);
          setSilent(!silent);
        }}
      >
        <svg viewBox="0 0 24 24">
          <path d="M3 9H7L12 5V19L7 15H3Z" />
          <path
            d={
              silent
                ? "M15 9L21 15M21 9L15 15"
                : "M15 8Q19 12 15 16M18 5Q25 12 18 19"
            }
          />
        </svg>
      </button>
      <button
        className="model"
        title={
          floorMode ? "Телевизор на табуретке" : "Чёрный телевизор на полу"
        }
        aria-pressed={floorMode}
        aria-label="Сменить телевизор"
        onClick={() => {
          if (scene.current) setFloorMode(scene.current.changeModel());
        }}
      >
        <svg viewBox="0 0 24 24">
          <path d="M8 2L12 6L16 2M6 21H18" />
          <rect
            x={floorMode ? 2 : 4}
            y="6"
            width={floorMode ? 20 : 16}
            height="13"
            rx="3"
          />
          <path d="M9 13H15M13 10L16 13L13 16" />
        </svg>
      </button>
      <footer>
        <button onClick={() => scene.current?.turn()}>
          <svg viewBox="0 0 24 24">
            <path d="M8 7C-3 9 1 17 12 17S27 9 15 7M8 13L12 17L8 21" />
          </svg>
          Обойти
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
