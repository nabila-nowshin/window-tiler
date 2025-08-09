import { useRef, useState } from "react";
import Window, { type Position } from "./components/Window";

let idCounter = 0;
const DEFAULT_W = 280;
const DEFAULT_H = 240;

type SnapSide = "left" | "right" | "top" | "bottom" | null;
type SnapRegion = { targetId: number | null; position: SnapSide } | null;

type Win = {
  id: number;
  color: string;
  position: Position;
  zIndex: number;
  size?: { width: number; height: number };
  snapRegion?: SnapRegion;
};

const App = () => {
  const [windows, setWindows] = useState<Win[]>([]);
  const highestZIndexRef = useRef(0);
  //to show overlay
  const [previewSnapRegions, setPreviewSnapRegions] = useState<
    Record<number, SnapRegion>
  >({});

  // layout function: returns a new windows array with position & size for snapped windows
  const recalculateLayouts = (winsIn: Win[]): Win[] => {
    const wins = winsIn.map((w) => ({
      ...w,
    }));
    const vw = window.innerWidth;
    const vh = window.innerHeight;

    const setWinRect = (
      winId: number,
      x: number,
      y: number,
      width: number,
      height: number
    ) => {
      const wi = wins.find((w) => w.id === winId);
      if (!wi) return;
      wi.position = { x, y };
      wi.size = { width, height };
    };

    // Screen-level groups(snapRegion.targetId===null)
    const screenGroups: Record<string, Win[]> = {
      left: [],
      right: [],
      top: [],
      bottom: [],
    };
    wins.forEach((w) => {
      if (!w.snapRegion) return;
      if (w.snapRegion.targetId === null) {
        const pos = w.snapRegion.position;
        if (pos) screenGroups[pos].push(w);
        // console.log(screenGroups);
      }
    });

    // Layout left group (stack vertically)
    if (screenGroups.left.length === 1) {
      const w = screenGroups.left[0];
      setWinRect(w.id, 0, 0, Math.floor(vw / 2), vh);
    } else if (screenGroups.left.length >= 2) {
      const count = screenGroups.left.length;
      const regionW = Math.floor(vw / 2);
      const regionH = Math.floor(vh / count);
      screenGroups.left.forEach((win, i) =>
        setWinRect(win.id, 0, i * regionH, regionW, regionH)
      );
    }

    // Layout right group
    if (screenGroups.right.length === 1) {
      const w = screenGroups.right[0];
      setWinRect(w.id, Math.floor(vw / 2), 0, Math.floor(vw / 2), vh);
    } else if (screenGroups.right.length >= 2) {
      const count = screenGroups.right.length;
      const regionW = Math.floor(vw / 2);
      const regionH = Math.floor(vh / count);
      screenGroups.right.forEach((win, i) =>
        setWinRect(win.id, Math.floor(vw / 2), i * regionH, regionW, regionH)
      );
    }

    // Top
    if (screenGroups.top.length === 1) {
      const w = screenGroups.top[0];
      setWinRect(w.id, 0, 0, vw, Math.floor(vh / 2));
    } else if (screenGroups.top.length >= 2) {
      const count = screenGroups.top.length;
      const regionW = Math.floor(vw / count);
      const regionH = Math.floor(vh / 2);
      screenGroups.top.forEach((win, i) =>
        setWinRect(win.id, i * regionW, 0, regionW, regionH)
      );
    }

    // Bottom
    if (screenGroups.bottom.length === 1) {
      const w = screenGroups.bottom[0];
      setWinRect(w.id, 0, Math.floor(vh / 2), vw, Math.floor(vh / 2));
    } else if (screenGroups.bottom.length >= 2) {
      const count = screenGroups.bottom.length;
      const regionW = Math.floor(vw / count);
      const regionH = Math.floor(vh / 2);
      screenGroups.bottom.forEach((win, i) =>
        setWinRect(win.id, i * regionW, Math.floor(vh / 2), regionW, regionH)
      );
    }

    // Nested , snapRegion.targetId != null
    const nestedMap = new Map<number, Win[]>();
    wins.forEach((w) => {
      if (!w.snapRegion) return;
      const t = w.snapRegion.targetId;
      if (t != null) {
        if (!nestedMap.has(t)) nestedMap.set(t, []);
        nestedMap.get(t)!.push(w);
      }
    });

    nestedMap.forEach((children, targetId) => {
      let target = wins.find((x) => x.id === targetId);
      if (!target) return;

      children.forEach((c) => {
        target = wins.find((x) => x.id === targetId);
        const tX = target.position.x;
        const tY = target.position.y;
        const tW = (target.size && target.size.width) || DEFAULT_W;
        const tH = (target.size && target.size.height) || DEFAULT_H;

        const p = c.snapRegion!.position;
        switch (p) {
          case "left":
            setWinRect(
              target.id,
              tX + Math.floor(tW / 2),
              tY,
              Math.floor(tW / 2),
              tH
            );
            setWinRect(c.id, tX, tY, Math.ceil(tW / 2), tH);
            break;
          case "right":
            setWinRect(target.id, tX, tY, Math.floor(tW / 2), tH);
            setWinRect(
              c.id,
              tX + Math.floor(tW / 2),
              tY,
              Math.ceil(tW / 2),
              tH
            );
            break;
          case "top":
            setWinRect(
              target.id,
              tX,
              tY + Math.floor(tH / 2),
              tW,
              tH - Math.floor(tH / 2)
            );
            setWinRect(c.id, tX, tY, tW, Math.floor(tH / 2));
            break;
          case "bottom":
            setWinRect(target.id, tX, tY, tW, Math.floor(tH / 2));
            setWinRect(
              c.id,
              tX,
              tY + Math.floor(tH / 2),
              tW,
              tH - Math.floor(tH / 2)
            );
            break;
        }
      });
    });

    // console.log("Screen groups:", screenGroups);
    // console.log("Nested groups:", nestedMap);

    return wins;
  };

  // create window
  const createWindow = () => {
    const viewportWidth = window.innerWidth;
    // console.log(viewportWidth);
    const viewportHeight = window.innerHeight;

    highestZIndexRef.current += 1;
    const newWindow: Win = {
      id: idCounter++,
      color: getRandomColor(),
      position: {
        x: Math.floor(Math.random() * (viewportWidth - DEFAULT_W)),
        y: Math.floor(Math.random() * (viewportHeight - DEFAULT_H)),
      },
      zIndex: highestZIndexRef.current,
      size: { width: DEFAULT_W, height: DEFAULT_H },
      snapRegion: null,
    };

    setWindows((prev) => recalculateLayouts([...prev, newWindow]));
    //console.log(windows);
  };

  //remove window
  const closeWindow = (id: number) =>
    setWindows((prev) => prev.filter((w) => w.id !== id));

  const updateWindowPosition = (id: number, newPos: Position) =>
    setWindows((prev) =>
      prev.map((win) => (win.id === id ? { ...win, position: newPos } : win))
    );

  const updateSize = (id, width, height) => {
    setWindows((prev) =>
      prev.map((win) =>
        win.id === id ? { ...win, size: { width, height } } : win
      )
    );
  };

  const updatePreviewSnapRegion = (id, snapRegion) => {
    setPreviewSnapRegions((prev) => ({ ...prev, [id]: snapRegion }));
    //console.log("Updating snapRegion for window", id, snapRegion);
  };

  //actual change
  const commitSnapRegion = (id) => {
    const snapRegion = previewSnapRegions[id] || null;

    setWindows((prev) => {
      const updated = prev.map((win) =>
        win.id === id ? { ...win, snapRegion } : win
      );
      return recalculateLayouts(updated);
    });

    setPreviewSnapRegions((prev) => {
      const copy = { ...prev };
      delete copy[id];
      return copy;
    });
  };

  const bringToFront = (id: number) => {
    highestZIndexRef.current += 1;
    setWindows((prev) =>
      prev.map((win) =>
        win.id === id ? { ...win, zIndex: highestZIndexRef.current } : win
      )
    );
  };

  return (
    <div className="w-[100vw] h-[100vh] relative bg-gray-100 overflow-hidden border-4 border-amber-500">
      {windows.map((win) => (
        <Window
          key={win.id}
          id={win.id}
          color={win.color}
          position={win.position}
          zIndex={win.zIndex}
          size={win.size}
          snapRegion={win.snapRegion ?? null}
          allWindows={windows}
          closeWindow={closeWindow}
          updateWindowPosition={updateWindowPosition}
          bringToFront={bringToFront}
          updatePreviewSnapRegion={updatePreviewSnapRegion}
          previewSnapRegions={previewSnapRegions}
          commitSnapRegion={commitSnapRegion}
          updateSize={updateSize}
        />
      ))}

      <button
        onClick={createWindow}
        className="absolute bottom-4 right-4 bg-blue-800 text-white px-4 py-2 rounded-full text-2xl z-100"
      >
        +
      </button>
    </div>
  );
};

function getRandomColor() {
  const randomColor = Math.floor(Math.random() * 16777215).toString(16);
  return `#${randomColor.padStart(6, "0")}`;
}

export default App;
