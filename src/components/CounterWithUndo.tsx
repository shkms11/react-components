import React, { useCallback, useEffect, useState } from "react";
import "./Tmp.css";
const CounterWithUndo: React.FC = () => {
  const [history, setHistory] = useState<number[]>([0]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [canRedo, setCanRedo] = useState(0);

  const currentValue = history[currentIndex];
  const canUndo = currentIndex > 0;

  const increment = () => {
    setCanRedo(0);
    const newValue = currentValue + 1;
    // Remove any "future" history after current point
    const newHistory = history.slice(0, currentIndex + 1);
    setHistory([...newHistory, newValue]);
    setCurrentIndex(currentIndex + 1);
  };

  const decrement = () => {
    setCanRedo(0);
    const newValue = currentValue - 1;

    const newHistory = history.slice(0, currentIndex + 1);
    setHistory([...newHistory, newValue]);
    setCurrentIndex(currentIndex + 1);
  };

  const undo = useCallback(() => {
    if (canUndo) {
      setCurrentIndex(currentIndex - 1);
      setCanRedo((prev) => prev + 1);
    }
  }, [canUndo, setCurrentIndex, setCanRedo, currentIndex]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const isMac = window.navigator.platform.toUpperCase().indexOf("MAC") >= 0;
      if (
        (isMac ? event.metaKey : event.ctrlKey) &&
        event.key.toLowerCase() === "z"
      ) {
        event.preventDefault();
        undo();
      }
    };
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [undo]);

  const redo = () => {
    if (canRedo) {
      setCurrentIndex(currentIndex + 1);
      setCanRedo((prev) => prev - 1);
    }
  };

  const reset = () => {
    const newValue = 0;
    const newHistory = history.slice(0, currentIndex + 1);
    setHistory([...newHistory, newValue]);
    setCurrentIndex(currentIndex + 1);
  };

  return (
    <div className="p-6 max-w-xl mx-auto">
      <h2 className="text-2xl font-bold mb-4">Counter with Undo</h2>

      {/* Current Value */}
      <div className="text-6xl font-bold text-blue-600 text-center my-8">
        {currentValue}
      </div>

      {/* Controls */}
      <div className="flex gap-3 mb-6">
        <button
          onClick={increment}
          className="flex-1 px-6 py-3 bg-green-500 text-white rounded-lg 
                     hover:bg-green-600 font-semibold"
        >
          +1
        </button>
        <button
          onClick={decrement}
          className="flex-1 px-6 py-3 bg-green-500 text-white rounded-lg
          hover:bg-green-600 font-semibold"
        >
          {" "}
          -1
        </button>
        <button
          onClick={undo}
          disabled={!canUndo}
          className={`flex-1 px-6 py-3 rounded-lg font-semibold ${
            canUndo
              ? "bg-blue-500 text-white hover:bg-blue-600"
              : "bg-gray-300 text-gray-500 cursor-not-allowed"
          }`}
        >
          ⟲ Undo
        </button>
        <button
          onClick={redo}
          disabled={!canRedo}
          className={`flex-1 px-6 py-3 rounded-lg font-semibold ${
            canRedo
              ? "bg-blue-500 text-white hover:bg-blue-600"
              : "bg-gray-300 text-gray-500 cursor-not-allowed"
          }`}
        >
          {" "}
          Redo
        </button>
        <button
          onClick={reset}
          className="flex-1 px-6 py-3 bg-red-400 text-white rounded-lg hover:bg-yellow-600 font-semibold"
        >
          Reset
        </button>
      </div>

      {/* Info */}
      <div className="bg-gray-50 p-4 rounded-lg text-sm">
        <p>
          Current position: {currentIndex + 1} of {history.length}
        </p>
        <p>Can undo: {canUndo ? "Yes" : "No"}</p>
        <p className="mt-2 text-gray-600">
          History:{" "}
          {history
            .map((item, index) =>
              index === currentIndex ? item + " here → " : item,
            )
            .join(" → ")}
        </p>
      </div>
    </div>
  );
};

export default CounterWithUndo;
