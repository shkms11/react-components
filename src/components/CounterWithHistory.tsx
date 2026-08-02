import React, { useState } from "react";
import "./Tmp.css";

const CounterWithHistory: React.FC = () => {
  const [count, setCount] = useState(0);
  const [history, setHistory] = useState<number[]>([0]); // Start with initial value

  const increment = () => {
    const newCount = count + 1;
    setCount(newCount);
    setHistory([...history, newCount]); // Add new value to history
  };

  const reset = () => {
    if (count !== 0) {
      const newCount = 0;
      setCount(newCount);
      setHistory([...history, newCount]);
      console.log("reseted to zero");
    }
  };

  const decrement = () => {
    const newCount = count - 1;
    setCount(newCount);
    setHistory([...history, newCount]);
  };

  return (
    <div className="p-6 max-w-xl mx-auto">
      <h2 className="text-2xl font-bold mb-4">Counter with History</h2>

      {/* Current Value */}
      <div className="text-6xl font-bold text-blue-600 text-center my-8">
        {count}
      </div>

      {/* Increment Button */}
      <button
        onClick={increment}
        className="w-full px-6 py-3 bg-blue-500 text-white rounded-lg 
                   hover:bg-blue-600 font-semibold mb-6"
      >
        Increment (+1)
      </button>

      <button
        onClick={decrement}
        className="w-full px-6 py-3 bg-blue-500 text-white rounded-lg
        hover:bg-blue-600 font-semibold mb-6"
      >
        decrement (-1)
      </button>

      <button
        onClick={reset}
        className="w-full px-6 py-3 bg-red500 text-white rounded-lg
        hover: bg-red-600 font-semibold mb-6"
      >
        Reset to 0
      </button>

      {/* History Display */}
      <div className="bg-gray-50 p-4 rounded-lg">
        <h3 className="font-semibold mb-2">
          History ({history.length} changes):
        </h3>
        <div className="flex flex-wrap gap-2">
          {history.map((value, index) =>
            value ? (
              <span
                key={index}
                className="px-3 py-1 bg-white border rounded text-sm"
              >
                {value}{" "}
                {index > 0
                  ? history[index] - history[index - 1] > 0
                    ? "+1"
                    : "-1"
                  : ""}
              </span>
            ) : (
              <span
                key={index}
                className="px-3 py-1 bg-red-300 border rounded text-sm"
              >
                {value}
              </span>
            ),
          )}
        </div>
      </div>
    </div>
  );
};

export default CounterWithHistory;
