import "./Tmp.css";

import React, { useState, useRef, useMemo, useEffect } from "react";

const SimpleVirtualList: React.FC = () => {
  const [scrollTop, setScrollTop] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);

  const renderCountRef = useRef(0);
  const items = useMemo(
    () => Array.from({ length: 1000 }, (_, i) => `Item ${i}`),
    [],
  );
  const itemHeight = 50;
  const containerHeight = 400;

  const startIndex = Math.floor(scrollTop / itemHeight);
  const visibleCount = Math.ceil(containerHeight / itemHeight);
  const endIndex = Math.min(items.length - 1, startIndex + visibleCount);

  const visibleItems = items.slice(startIndex, endIndex + 1);

  const totalHeight = items.length * itemHeight;

  const offsetY = startIndex * itemHeight;

  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    setScrollTop(e.currentTarget.scrollTop);
  };
  const handleScrollToTop = () => {
    if (containerRef.current) containerRef.current.scrollTop = 0;
  };
  const handleScrolltoBottom = () => {
    if (containerRef.current)
      containerRef.current.scrollTop =
        containerRef.current.scrollHeight - containerRef.current.clientHeight;
  };
  const handleSearch = (itemNo: number) => {
    if (itemNo < 0 || itemNo >= items.length) return;

    const scrollPosition = itemNo * itemHeight;

    if (containerRef.current) {
      containerRef.current.scrollTop = scrollPosition;
    }
  };
  useEffect(() => {
    renderCountRef.current++;
  });
  return (
    <div className="p-6 max-w-2xl mx-auto">
      <h2 className="text-2xl font-bold mb-4">Simple Virtual List</h2>

      {/* Stats */}
      <div className="flex gap-4 mb-4 p-4 bg-blue-50 rounded-lg">
        <div>
          <p className="text-xs text-gray-600">Total Items</p>
          <p className="text-xl font-bold">{items.length}</p>
        </div>
        <div>
          <p className="text-xs text-gray-600">Rendering</p>
          <p className="text-xl font-bold text-green-600">
            {visibleItems.length}
          </p>
        </div>
        <div>
          <p className="text-xs text-gray-600">Efficiency</p>
          <p className="text-xl font-bold text-purple-600">
            {((visibleItems.length / items.length) * 100).toFixed(1)}%
          </p>
        </div>
      </div>

      {/* Scrollable Container */}
      <div
        ref={containerRef}
        onScroll={handleScroll}
        className="border-2 border-gray-300 rounded-lg overflow-auto relative bg-white"
        style={{ height: containerHeight }}
      >
        {/* Spacer - creates scrollbar */}
        <div style={{ height: totalHeight, position: "relative" }}>
          {/* Visible items - positioned absolutely */}
          <div
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              right: 0,
              transform: `translateY(${offsetY}px)`, // Move to correct position
            }}
          >
            {visibleItems.map((item, index) => {
              const actualIndex = startIndex + index;
              return (
                <div
                  key={actualIndex}
                  className={`flex items-center px-4 border-b ${
                    actualIndex % 2 === 0 ? "bg-gray-50" : "bg-white"
                  }`}
                  style={{ height: itemHeight }}
                >
                  <span className="font-bold text-gray-400 mr-3">
                    #{actualIndex}
                  </span>
                  <span>{item}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
      {/*scrool to buttons*/}
      <div>
        <button onClick={handleScrollToTop}>Scroll to top</button>
        <button onClick={handleScrolltoBottom}>Scroll to bottom</button>
      </div>
      {/* serch an item*/}
      <div>
        <label>search an item</label>
        <input
          type="number"
          onChange={(e) => {
            const value = Number(e.target.value);
            if (!isNaN(value)) {
              handleSearch(value);
            }
          }}
        />
      </div>
      {/* Debug Info */}
      <div className="mt-4 p-3 bg-gray-50 rounded text-sm">
        <p>
          Scroll: {Math.round(scrollTop)}px | Range: {startIndex}-{endIndex}
        </p>
        <p>Total render: {renderCountRef.current}</p>
      </div>
    </div>
  );
};

export default SimpleVirtualList;
