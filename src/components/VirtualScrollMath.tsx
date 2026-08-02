import React, { useState } from "react";
import "./Tmp.css";

const VirtualScrollMath: React.FC = () => {
  const [scrollTop, setScrollTop] = useState(0);
  const [itemHeight] = useState(50);
  const [containerHeight] = useState(400);
  const [totalItems] = useState(1000);
  const [overscan, setOverscan] = useState(1);
  const [startIndex, setStartIndex] = useState(
    Math.floor(scrollTop / itemHeight),
  );

  // THESE ARE THE KEY CALCULATIONS!
  const visibleCount = Math.ceil(containerHeight / itemHeight);

  const [endIndex, setEndIndex] = useState(
    Math.min(totalItems - 1, startIndex + visibleCount),
  );

  const handleOverscan = (inputOverscan: number) => {
    if (inputOverscan < 0) {
      console.warn("Oversacn can't be negative. Setting to 0.");
      setOverscan(0);
    } else {
      setOverscan(inputOverscan);
    }

    const newStartIndex = Math.max(
      0,
      Math.floor(scrollTop / itemHeight) - inputOverscan,
    );
    const newEndIndex = Math.min(
      totalItems - 1,
      Math.floor(scrollTop / itemHeight) + visibleCount + inputOverscan,
    );

    setStartIndex(newStartIndex);
    setEndIndex(newEndIndex);
  };

  return (
    <div className="p-6 max-w-2xl mx-auto">
      <h2 className="text-2xl font-bold mb-4">
        Virtual Scroll Math Calculator
      </h2>

      {/*Input Overscan */}

      <div className="">
        <label>
          Overscan:
          <input
            type="number"
            value={overscan}
            onChange={(e) => handleOverscan(Number(e.target.value))}
            min={0}
          />
        </label>
      </div>

      {/* Interactive Slider */}
      <div className="mb-6">
        <label className="block font-semibold mb-2">
          Scroll Position: {scrollTop}px
        </label>
        <input
          type="range"
          min="0"
          max={totalItems * itemHeight - containerHeight}
          value={scrollTop}
          onChange={(e) => setScrollTop(Number(e.target.value))}
          className="w-full"
        />
      </div>

      {/* Calculations Explained */}
      <div className="space-y-4">
        <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
          <h3 className="font-bold text-blue-900 mb-2">
            Step 1: First Visible Item
          </h3>
          <code className="block bg-white p-2 rounded text-sm">
            startIndex = Math.floor({scrollTop} / {itemHeight}) = {startIndex}
          </code>
          <p className="text-sm text-blue-800 mt-2">
            "Which item is at the top of the viewport?"
          </p>
        </div>

        <div className="bg-green-50 p-4 rounded-lg border border-green-200">
          <h3 className="font-bold text-green-900 mb-2">
            Step 2: How Many Fit?
          </h3>
          <code className="block bg-white p-2 rounded text-sm">
            visibleCount = Math.ceil({containerHeight} / {itemHeight}) ={" "}
            {visibleCount}
          </code>
          <p className="text-sm text-green-800 mt-2">
            "How many items can fit in the viewport?"
          </p>
        </div>

        <div className="bg-purple-50 p-4 rounded-lg border border-purple-200">
          <h3 className="font-bold text-purple-900 mb-2">
            Step 3: Last Visible Item
          </h3>
          <code className="block bg-white p-2 rounded text-sm">
            endIndex = {startIndex} + {visibleCount} = {endIndex}
          </code>
          <p className="text-sm text-purple-800 mt-2">
            "Which item is at the bottom of the viewport?"
          </p>
        </div>

        <div className="bg-yellow-50 p-4 rounded-lg border border-yellow-200">
          <h3 className="font-bold text-yellow-900 mb-2">Result:</h3>
          <p className="text-lg">
            Render items{" "}
            <strong className="text-yellow-700">{startIndex}</strong> to{" "}
            <strong className="text-yellow-700">{endIndex}</strong>
          </p>
          <p className="text-sm text-yellow-800 mt-2">
            That's only <strong>{endIndex - startIndex + 1}</strong> items
            instead of <strong>{totalItems}</strong>!
            <br />
            <span className="font-bold">
              {(((endIndex - startIndex + 1) / totalItems) * 100).toFixed(2)}%
              of total
            </span>
          </p>
        </div>
      </div>

      {/* Visual Representation */}
      <div className="mt-6 bg-gray-50 p-4 rounded-lg">
        <h3 className="font-semibold mb-3">Visual Representation:</h3>
        <div
          className="bg-white border-2 border-gray-300 rounded"
          style={{ height: "200px", overflow: "auto", position: "relative" }}
        >
          <div style={{ height: totalItems * 20 + "px", position: "relative" }}>
            {Array.from({ length: totalItems }).map((_, i) => {
              const isVisible = i >= startIndex && i <= endIndex;
              if (!isVisible && i % 50 !== 0) return null; // Show every 50th for reference

              return (
                <div
                  key={i}
                  style={{
                    height: "20px",
                    position: "absolute",
                    top: i * 20,
                    left: 0,
                    right: 0,
                  }}
                  className={`border-b flex items-center px-2 text-xs ${
                    isVisible
                      ? "bg-green-200 font-bold"
                      : "bg-gray-100 text-gray-400"
                  }`}
                >
                  Item {i} {isVisible && "← RENDERED"}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

export default VirtualScrollMath;
