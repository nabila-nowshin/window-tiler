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

  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement, MouseEvent>) => {
    setDragging(true);
    setOffset({
      x: e.clientX - position.x,
      y: e.clientY - position.y,
    });
    bringToFront(id);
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

    if (isNearLeft) setSnappingSide("left");
    else if (isNearRight) setSnappingSide("right");
    else if (isNearTop) setSnappingSide("top");
    else if (isNearBottom) setSnappingSide("bottom");
    else setSnappingSide(null);
  };

  const handleMouseUp = () => {
    setDragging(false);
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
          zIndex,
        }}
        className="absolute w-70 h-60 rounded shadow-lg flex flex-col"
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
