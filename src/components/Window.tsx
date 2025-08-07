import React from "react";

interface WindowProps {
  id: number;
  color: string;
  position: {
    x: number;
    y: number;
  };
}

const Window: React.FC<WindowProps> = ({ id, color, position }) => {
  return (
    <div
      style={{
        backgroundColor: color,
        top: position.y,
        left: position.x,
      }}
      className="absolute w-70 h-60 rounded shadow-lg text-white"
    >
      <div className="bg-black bg-opacity-30 px-2 py-1 cursor-move">
        Window #{id}
      </div>
    </div>
  );
};

export default Window;
