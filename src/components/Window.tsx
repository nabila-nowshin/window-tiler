import React, { useState } from "react";

export interface Position {
  x: number;
  y: number;
}
export interface WindowProps {
  id: number;
  color: string;
  position: Position;
  closeWindow: (id: number) => void;
  updateWindowPosition: (id: number, newPos: Position) => void;
  zIndex: number;
  bringToFront: (id: number) => void;
}

const Window: React.FC<WindowProps> = ({
  id,
  color,
  position,
  closeWindow,
  updateWindowPosition,
  bringToFront,
  zIndex,
}) => {
  const [dragging, setDragging] = useState<boolean>(false);

  const [offset, setOffset] = useState<Position>({ x: 0, y: 0 });

  const [snappingSide, setSnappingSide] = useState<
    "left" | "right" | "top" | "bottom" | null
  >(null);

  const [snapSize, setSnapSize] = useState<{
    width: number;
    height: number;
  } | null>(null);

  const snappingRef = React.useRef<"left" | "right" | "top" | "bottom" | null>(
    null
  );

  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement, MouseEvent>) => {
    setDragging(true);
    setOffset({
      x: e.clientX - position.x,
      y: e.clientY - position.y,
    });
    bringToFront(id);
    // setSnappingSide("left");
    // console.log(snappingSide);
  };

  const handleMouseMove = (e: MouseEvent) => {
    if (!dragging) return;
    const newX = e.clientX - offset.x;
    const newY = e.clientY - offset.y;
    updateWindowPosition(id, { x: newX, y: newY });

    const threshold = 30;
    const windowWidth = 280;
    const windowHeight = 240;

    const isNearLeft = newX <= threshold;
    const isNearRight = newX + windowWidth >= window.innerWidth - threshold;
    const isNearTop = newY <= threshold;
    const isNearBottom = newY + windowHeight >= window.innerHeight - threshold;

    if (isNearLeft) {
      snappingRef.current = "left";
      setSnappingSide("left");
      console.log("Snapping to:", snappingRef.current);
    } else if (isNearRight) {
      snappingRef.current = "right";
      setSnappingSide("right");
    } else if (isNearTop) {
      snappingRef.current = "top";
      setSnappingSide("top");
    } else if (isNearBottom) {
      snappingRef.current = "bottom";
      setSnappingSide("bottom");
    }

    // else setSnappingSide(null);
  };

  const handleMouseUp = () => {
    setDragging(false);

    const vw = window.innerWidth;
    const vh = window.innerHeight;

    const newSnap = snappingRef.current;
    //console.log(newSnap);

    if (newSnap) {
      console.log(window.innerHeight);
      let newX = position.x;
      let newY = position.y;
      let width = 0;
      let height = 0;

      switch (newSnap) {
        case "left":
          newX = 0;
          newY = 0;
          width = vw / 2;
          height = vh;
          console.log("left");
          break;
        case "right":
          newX = vw / 2;
          newY = 0;
          width = vw / 2;
          height = vh;
          break;
        case "top":
          newX = 0;
          newY = 0;
          width = vw;
          height = vh / 2;
          break;
        case "bottom":
          newX = 0;
          newY = vh / 2;
          width = vw;
          height = vh / 2;
          break;
      }

      updateWindowPosition(id, { x: newX, y: newY });
      setSnapSize({ width, height });
      console.log("Snapped to:", newSnap);
      console.log("Dimensions:", width, height);
    }

    setSnappingSide(null);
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
  }, [dragging]);

  const renderSnapOverlay = () => {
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
      {renderSnapOverlay()}
      <div
        style={{
          backgroundColor: color,
          top: position.y,
          left: position.x,
          zIndex: zIndex,
          width: snapSize ? `${snapSize.width}px` : "280px",
          height: snapSize ? `${snapSize.height}px` : "240px",
        }}
        className="absolute rounded shadow-lg flex flex-col"
      >
        {/* Header */}
        <div
          className="bg-gray-800 h-8 cursor-move relative text-white "
          onMouseDown={handleMouseDown}
        >
          <div
            className="bg-red-500 absolute right-0 px-3 py-1 cursor-pointer"
            onClick={() => closeWindow(id)}
          >
            X
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 flex justify-center items-center ">
          <h1 className="font-semibold">Window - {id}</h1>
        </div>
      </div>
    </>
  );
};

export default Window;
