import React, { useState } from "react";
export interface Position {
  x: number;
  y: number;
}
export interface WindowProps {
  id: number;
  color: string;
  position: Position;
  zIndex: number;
  size?: { width: number; height: number } | null;
  allWindows?: any[];
  snapRegion?: {
    targetId: number | null;
    position: "left" | "right" | "top" | "bottom" | null;
  } | null;
  updatePreviewSnapRegion?: (
    id: number,
    snapRegion: {
      targetId: number | null;
      position: "left" | "right" | "top" | "bottom" | null;
    } | null
  ) => void;
  updateSize: (id: number, width: number, height: number) => void;
  commitSnapRegion: (id: number) => void;
  closeWindow: (id: number) => void;
  updateWindowPosition: (id: number, newPos: Position) => void;
  bringToFront: (id: number) => void;
  previewSnapRegions?: Record<
    number,
    {
      targetId: number | null;
      position: "left" | "right" | "top" | "bottom" | null;
    } | null
  >;
  unsnapWindow?: (id: number) => void;
}

const Window: React.FC<WindowProps> = ({
  id,
  color,
  position,
  size,
  allWindows = [],
  updateSize,
  updatePreviewSnapRegion,
  closeWindow,
  updateWindowPosition,
  bringToFront,
  commitSnapRegion,
  previewSnapRegions,
  zIndex,
  unsnapWindow,
}) => {
  const [dragging, setDragging] = useState(false);
  const [offset, setOffset] = useState<Position>({ x: 0, y: 0 });
  const [snappingSide, setSnappingSide] = useState<
    "left" | "right" | "top" | "bottom" | null
  >(null);
  const snappingRef = React.useRef<"left" | "right" | "top" | "bottom" | null>(
    null
  );

  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement, MouseEvent>) => {
    setDragging(true);
    setOffset({ x: e.clientX - position.x, y: e.clientY - position.y });
    bringToFront(id);
  };

  const handleMouseMove = (e: MouseEvent) => {
    updateSize(id, 280, 240);
    // console.log("unsnapping");
    // unsnapWindow?.(id);
    if (!dragging) return;
    //newx,newy=>top left
    const newX = e.clientX - offset.x;
    const newY = e.clientY - offset.y;
    updateWindowPosition(id, { x: newX, y: newY });

    const threshold = 30;
    const windowWidth = size?.width ?? 280;
    const windowHeight = size?.height ?? 240;

    // Screen edges
    if (newX <= threshold) {
      snappingRef.current = "left";
      setSnappingSide("left");
      updatePreviewSnapRegion?.(id, { targetId: null, position: "left" });
      return;
    }
    if (newX + windowWidth >= window.innerWidth - threshold) {
      snappingRef.current = "right";
      setSnappingSide("right");
      updatePreviewSnapRegion?.(id, { targetId: null, position: "right" });
      return;
    }
    if (newY <= threshold) {
      snappingRef.current = "top";
      setSnappingSide("top");
      updatePreviewSnapRegion?.(id, { targetId: null, position: "top" });
      return;
    }
    if (newY + windowHeight >= window.innerHeight - threshold) {
      snappingRef.current = "bottom";
      setSnappingSide("bottom");
      updatePreviewSnapRegion?.(id, { targetId: null, position: "bottom" });
      return;
    }

    //nested inside other windows
    snappingRef.current = null;
    setSnappingSide(null);
    updatePreviewSnapRegion?.(id, null);

    const hovered = allWindows.find((w) => {
      if (w.id === id) return false; // except self

      const isInside =
        newX >= w.position.x &&
        newX + windowWidth <= w.position.x + (w.size?.width ?? 280) &&
        newY >= w.position.y &&
        newY + windowHeight <= w.position.y + (w.size?.height ?? 240);

      // console.log(`Is dragged window fully inside hovered window? ${isInside}`);

      return isInside;
    });

    if (hovered) {
      const centerX = newX + windowWidth / 2;
      const centerY = newY + windowHeight / 2;
      const tW = hovered.size?.width ?? 280;
      const tH = hovered.size?.height ?? 240;

      const distLeft = centerX - hovered.position.x;
      const distRight = hovered.position.x + tW - centerX;
      const distTop = centerY - hovered.position.y;
      const distBottom = hovered.position.y + tH - centerY;

      const minDist = Math.min(distLeft, distRight, distTop, distBottom);

      if (minDist === distLeft) {
        updatePreviewSnapRegion?.(id, {
          targetId: hovered.id,
          position: "left",
        });
      } else if (minDist === distRight) {
        updatePreviewSnapRegion?.(id, {
          targetId: hovered.id,
          position: "right",
        });
      } else if (minDist === distTop) {
        updatePreviewSnapRegion?.(id, {
          targetId: hovered.id,
          position: "top",
        });
      } else if (minDist === distBottom) {
        updatePreviewSnapRegion?.(id, {
          targetId: hovered.id,
          position: "bottom",
        });
      }
      return;
    } else {
      updatePreviewSnapRegion?.(id, null);
    }
  };

  const handleMouseUp = () => {
    //console.log("Mouse up - clearing dragging and snap");
    setDragging(false);
    setSnappingSide(null);
    updatePreviewSnapRegion?.(id, null);
    commitSnapRegion(id);
  };

  React.useEffect(() => {
    if (dragging) {
      window.addEventListener("mousemove", handleMouseMove);
      window.addEventListener("mouseup", handleMouseUp);
    } else {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseup", handleMouseUp);
    }
    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseup", handleMouseUp);
    };
  }, [dragging, offset, size, allWindows]);

  // overlay: show incoming preview inside target window if another window previews snapping into it
  const incomingPreviewSnap =
    previewSnapRegions &&
    Object.values(previewSnapRegions).find(
      (snap) => snap && snap.targetId === id
    );

  //console.log("incomingPreviewSnap", incomingPreviewSnap);

  // render nested snap overlay inside this window
  const renderNestedSnapOverlay = () => {
    if (!incomingPreviewSnap) return null;

    const incomingPos = incomingPreviewSnap.position;
    if (!incomingPos) return null;

    if (incomingPos === "left")
      return (
        <div className="absolute inset-0 pointer-events-none z-40">
          <div className="absolute top-0 left-0 w-1/2 h-full bg-blue-400 opacity-30" />
        </div>
      );
    if (incomingPos === "right")
      return (
        <div className="absolute inset-0 pointer-events-none z-40">
          <div className="absolute top-0 right-0 w-1/2 h-full bg-blue-400 opacity-30" />
        </div>
      );
    if (incomingPos === "top")
      return (
        <div className="absolute inset-0 pointer-events-none z-40">
          <div className="absolute top-0 left-0 w-full h-1/2 bg-blue-400 opacity-30" />
        </div>
      );
    if (incomingPos === "bottom")
      return (
        <div className="absolute inset-0 pointer-events-none z-40">
          <div className="absolute bottom-0 left-0 w-full h-1/2 bg-blue-400 opacity-30" />
        </div>
      );

    return null;
  };

  // render screen edge overlay
  const renderScreenEdgeOverlay = () => {
    if (!snappingSide) return null;

    return (
      <div className="fixed inset-0 pointer-events-none z-40">
        {snappingSide === "left" && (
          <div className="absolute top-0 left-0 w-1/2 h-full bg-blue-400 opacity-30" />
        )}
        {snappingSide === "right" && (
          <div className="absolute top-0 right-0 w-1/2 h-full bg-blue-400 opacity-30" />
        )}
        {snappingSide === "top" && (
          <div className="absolute top-0 left-0 w-full h-1/2 bg-blue-400 opacity-30" />
        )}
        {snappingSide === "bottom" && (
          <div className="absolute bottom-0 left-0 w-full h-1/2 bg-blue-400 opacity-30" />
        )}
      </div>
    );
  };

  return (
    <>
      {/* Screen edge overlay  */}
      {renderScreenEdgeOverlay()}

      {/* Window container */}
      <div
        style={{
          position: "absolute",
          backgroundColor: color,
          top: position.y,
          left: position.x,
          zIndex,
          width: size ? `${size.width}px` : "280px",
          height: size ? `${size.height}px` : "240px",
        }}
        className="rounded-2xl shadow-lg"
      >
        <div className="relative flex flex-col w-full h-full">
          {/* Nested snap overlay inside window */}
          {renderNestedSnapOverlay()}

          <div
            className="bg-gray-800 h-8 cursor-move relative text-white"
            onMouseDown={handleMouseDown}
          >
            <div
              className="bg-red-500 absolute right-0 px-3 py-1 cursor-pointer"
              onClick={() => closeWindow(id)}
            >
              X
            </div>
          </div>
          <div className="flex-1 flex justify-center items-center">
            <h1 className="font-semibold">Window - {id}</h1>
          </div>
        </div>
      </div>
    </>
  );
};

export default Window;
