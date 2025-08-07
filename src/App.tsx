// import React, { useState } from 'react';
// import Window from './components/Window';

import { useState } from "react";
import Window from "./components/Window";

let idCounter = 0;

const App = () => {
  const [windows, setWindows] = useState<any[]>([]);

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
      },
    };
    setWindows([...windows, newWindow]);
  };

  return (
    <div className="w-[100vw] h-[100vh] relative bg-gray-100 overflow-hidden  border-4 border-amber-500">
      {windows.map((win) => (
        <Window key={win.id} {...win} />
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
