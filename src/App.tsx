import { useState } from "react";
import Window, { type Position } from "./components/Window";

let idCounter = 0;

const App = () => {
  const [windows, setWindows] = useState<any[]>([]);
  const [highestZIndex, setHighestZIndex] = useState(1);

  const createWindow = () => {
    const viewportWidth = window.innerWidth;
    const viewportHeight = window.innerHeight;

    const windowWidth = 280;
    const windowHeight = 240;

    const newWindow = {
      id: idCounter++,
      color: getRandomColor(),
      position: {
        x: Math.floor(Math.random() * (viewportWidth - windowWidth)),
        y: Math.floor(Math.random() * (viewportHeight - windowHeight)),
        zIndex: highestZIndex + 1,
      },
    };
    setWindows([...windows, newWindow]);
  };

  const closeWindow = (id: number) => {
    setWindows((prev) => prev.filter((win) => win.id !== id));
  };

  const updateWindowPosition = (id: number, newPos: Position) => {
    setWindows((prev) =>
      prev.map((win) => (win.id === id ? { ...win, position: newPos } : win))
    );
  };

  const bringToFront = (id: number) => {
    setHighestZIndex((prev) => prev + 1);
    setWindows((prev) =>
      prev.map((win) =>
        win.id === id ? { ...win, zIndex: highestZIndex + 1 } : win
      )
    );
  };

  return (
    <div className="w-[100vw] h-[100vh] relative bg-gray-100 overflow-hidden  border-4 border-amber-500">
      {windows.map((win) => (
        <Window
          key={win.id}
          {...win}
          closeWindow={closeWindow}
          updateWindowPosition={updateWindowPosition}
          bringToFront={bringToFront}
          zIndex={win.zIndex}
        />
      ))}

      <button
        onClick={createWindow}
        className="absolute bottom-4 right-4 bg-blue-800 text-white px-4 py-2 rounded-full text-2xl"
      >
        +
      </button>
    </div>
  );
};

//random colors for the window
function getRandomColor() {
  const randomColor = Math.floor(Math.random() * 16777215).toString(16);
  return `#${randomColor.padStart(6, "0")}`;
}

export default App;
