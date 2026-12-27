import { GameAuth, GameButton, GameModal, GameShell, GameTopbar, useSound } from "@freegamestore/games";
import { useEffect, useRef, useState } from "react";
import "./game/extras";
import { createGame } from "./game/game";
import { lang, words } from "./words";

/** The scene is drawn on one canvas (see src/game); React holds the frame and the photo card. */
function Stage() {
  const frameRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const safeRef = useRef<HTMLDivElement>(null);
  const gameRef = useRef<ReturnType<typeof createGame> | null>(null);
  const [top, setTop] = useState(0);
  const [photo, setPhoto] = useState<string | null>(null);
  const { muted } = useSound();

  useEffect(() => {
    const canvas = canvasRef.current;
    const frame = frameRef.current;
    if (!canvas || !frame || !canvas.getContext("2d")) return;
    const game = createGame(canvas, {
      lang,
      hostSound: true,
      storage: safeStorage,
      insets: () => {
        const s = safeRef.current ? getComputedStyle(safeRef.current) : null;
        const px = (v: string | undefined) => Number.parseFloat(v ?? "") || 0;
        return { t: 0, r: px(s?.paddingRight), b: px(s?.paddingBottom), l: px(s?.paddingLeft) };
      },
      onPhoto: (card: HTMLCanvasElement) => setPhoto(card.toDataURL("image/jpeg", 0.92)),
    });
    gameRef.current = game;
    const fit = () => {
      setTop(frame.getBoundingClientRect().top);
      game.resize();
    };
    fit();
    const watch = new ResizeObserver(fit);
    watch.observe(frame);
    watch.observe(canvas);
    document.fonts?.load('40px "Ma Shan Zheng"', "圣诞快乐").catch(() => undefined);
    return () => {
      watch.disconnect();
      game.destroy();
      gameRef.current = null;
    };
  }, []);

  useEffect(() => {
    gameRef.current?.setMuted(muted);
  }, [muted]);

  return (
    <div ref={frameRef} className="absolute inset-0">
      {/* Runs to the very bottom edge, under the home indicator, so no strip shows there. */}
      <canvas
        ref={canvasRef}
        role="img"
        aria-label={words.scene}
        // dynamic: starts where the topbar ends
        style={{ top: `${top}px`, height: `calc(100% - ${top}px)` }}
        className="fixed left-0 block w-full touch-none"
      />
      <div
        ref={safeRef}
        aria-hidden="true"
        className="pointer-events-none invisible fixed pr-[env(safe-area-inset-right,0px)] pb-[env(safe-area-inset-bottom,0px)] pl-[env(safe-area-inset-left,0px)]"
      />
      <GameModal open={photo !== null} onClose={() => setPhoto(null)} title={words.photoTitle}>
        {photo && (
          <div className="flex flex-col items-center gap-3">
            <img
              src={photo}
              alt={words.photoAlt}
              className="max-h-[52dvh] w-auto max-w-full rounded-lg [-webkit-touch-callout:default]"
            />
            <p className="m-0 text-center text-sm text-muted">{words.photoHint}</p>
            <GameButton block onClick={() => void keepPhoto(photo)}>
              {words.photoSave}
            </GameButton>
          </div>
        )}
      </GameModal>
    </div>
  );
}

/** Private windows can refuse localStorage; the tree then lasts for the visit. */
const memory = new Map<string, string>();
const safeStorage = {
  getItem(key: string) {
    try {
      return localStorage.getItem(key) ?? memory.get(key) ?? null;
    } catch {
      return memory.get(key) ?? null;
    }
  },
  setItem(key: string, value: string) {
    memory.set(key, value);
    try {
      localStorage.setItem(key, value);
    } catch {
      // kept in memory
    }
  },
};

/** Phones and iPads get the share sheet (with "Save Image"); computers get a download. */
async function keepPhoto(url: string) {
  const bytes = Uint8Array.from(atob(url.slice(url.indexOf(",") + 1)), (c) => c.charCodeAt(0));
  const file = new File([bytes], "christmas-tree.jpg", { type: "image/jpeg" });
  if (navigator.maxTouchPoints > 0 && navigator.canShare?.({ files: [file] })) {
    await navigator.share({ files: [file] }).catch(() => undefined);
    return;
  }
  const link = document.createElement("a");
  link.href = url;
  link.download = file.name;
  link.click();
}

export default function App() {
  useEffect(() => {
    document.documentElement.lang = lang;
  }, []);
  return (
    <GameShell
      topbar={
        <div className="pt-[env(safe-area-inset-top,0px)] pr-[env(safe-area-inset-right,0px)] pl-[env(safe-area-inset-left,0px)]">
          <GameTopbar
            title={words.title}
            actions={<GameAuth />}
            about={
              <p className="m-0">
                {words.about}{" "}
                <a className="text-accent-ink" href="https://freegamestore.online">
                  freegamestore.online
                </a>
              </p>
            }
            rules={
              <ul className="m-0 flex list-none flex-col gap-4 p-0">
                {words.rules.map((r) => (
                  <li key={r.heading}>
                    <strong className="block text-ink">{r.heading}</strong>
                    <span className="text-muted">{r.text}</span>
                  </li>
                ))}
              </ul>
            }
          />
        </div>
      }
    >
      <Stage />
    </GameShell>
  );
}
