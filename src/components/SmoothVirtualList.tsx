import "./Tmp.css";
import React, { useState, useRef, useMemo, useEffect } from "react";

const SmoothVirtualList: React.FC = () => {
  const [scrollTop, setScrollTop] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const [overscanMode, setOverscanMode] = useState<boolean>(true);
  const [overscan, setOverscan] = useState(3);

  const [scrollSpeed, setScrollSpeed] = useState(0);
  const prevScrollTop = useRef(scrollTop);
  const prevTimestamp = useRef(Date.now());

  const [inputOverscan, setInputOverscan] = useState<number>(3);

  const [fps, setFps] = useState(0);
  const frames = useRef(0);
  const lastTime = useRef(performance.now());

  useEffect(() => {
    const update = () => {
      frames.current++;
      const now = performance.now();
      const delta = now - lastTime.current;

      if (delta >= 1000) {
        setFps(frames.current);
        frames.current = 0;
        lastTime.current = now;
      }
      requestAnimationFrame(update);
    };
    requestAnimationFrame(update);
  }, []);

  const handleInputOverscan = (e: number) => {
    if (e !== undefined && e !== null) {
      // basic check to avoid invalid input
      setInputOverscan(e);
    }
  };

  useEffect(() => {
    const now = Date.now();
    const deltaTime = now - prevTimestamp.current || 16;

    const deltaScroll = Math.abs(scrollTop - prevScrollTop.current);

    const speed = deltaScroll / deltaTime;
    setScrollSpeed(speed);

    prevScrollTop.current = scrollTop;
    prevTimestamp.current = now;
  }, [scrollTop]);

  const items = useMemo(
    () => Array.from({ length: 1000 }, (_, i) => `Item ${i}`),
    [],
  );
  const itemHeight = 50;
  const containerHeight = 400;

  const startIndex = Math.floor(scrollTop / itemHeight);
  const visibleCount = Math.ceil(containerHeight / itemHeight);

  const startWithOverscan = Math.max(0, startIndex - overscan);
  const endWithOverscan = Math.min(
    items.length - 1,
    startIndex + visibleCount + overscan,
  );

  const visibleItems = items.slice(startWithOverscan, endWithOverscan + 1);
  const totalHeight = items.length * itemHeight;
  const offsetY = startWithOverscan * itemHeight;

  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    setScrollTop(e.currentTarget.scrollTop);
  };

  const handleOverscanMode = () => {
    setOverscanMode((prev) => {
      return !prev;
    });
  };

  const handleOverscan = () => {
    if (overscanMode) {
      setOverscan(inputOverscan);
    } else setOverscan(0);
  };

  useEffect(() => {
    handleOverscan();
  }, [overscanMode, overscan]);
  useEffect(() => {
    setOverscan(inputOverscan);
  }, [inputOverscan]);

  return (
    <div className="p-6 max-w-2xl mx-auto">
      <h2 className="text-2xl font-bold mb-4">
        Smooth Virtual List (with Overscan)
      </h2>
      <div
        style={{
          position: "fixed",
          top: 10,
          right: 10,
          backgroundColor: "rgba(0,0,0,0.7)",
          color: "white",
          padding: "5px 10px",
          borderRadius: "5px",
          fontSize: "14px",
        }}
      >
        FPS: {fps}
      </div>
      <div className="mt-2 bg-gray-50 rounded text-sm text-gray-600">
        Scroll speed: {scrollSpeed.toFixed(2)} pixels/ms
      </div>

      <div className="mt-4 p-4 mb-4 bg-gray-50 rounded-lg text-sm flex items-center gap-3">
        <span className="font-semibold">Overscan Mode:</span>
        <button
          onClick={handleOverscanMode}
          className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2
      ${overscanMode ? "bg-green-400" : "bg-gray-300"}`}
          role="switch"
          aria-checked={overscanMode}
        >
          <span
            className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform
        ${overscanMode ? "translate-x-6" : "translate-x-1"}`}
          />
        </button>

        {overscanMode && (
          <input
            type="range"
            min={0}
            max={10}
            step={1}
            value={inputOverscan} // current overscan value from state
            onChange={(e) => handleInputOverscan(parseInt(e.target.value))}
            className="w-40"
            aria-label="Overscan value"
          />
        )}
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-3 mb-4">
        <div className="bg-blue-50 p-3 rounded-lg">
          <p className="text-xs text-gray-600">Total</p>
          <p className="text-xl font-bold">{items.length}</p>
        </div>
        <div className="bg-green-50 p-3 rounded-lg">
          <p className="text-xs text-gray-600">Visible</p>
          <p className="text-xl font-bold text-green-600">{visibleCount}</p>
        </div>
        <div className="bg-purple-50 p-3 rounded-lg">
          <p className="text-xs text-gray-600">With Buffer</p>
          <p className="text-xl font-bold text-purple-600">
            {visibleItems.length}
          </p>
        </div>
        <div className="bg-orange-50 p-3 rounded-lg">
          <p className="text-xs text-gray-600">Overscan</p>
          <p className="text-xl font-bold text-orange-600">±{overscan}</p>
        </div>
      </div>

      {/* Scrollable Container */}
      <div
        ref={containerRef}
        onScroll={handleScroll}
        className="border-2 border-gray-300 rounded-lg overflow-auto relative bg-white"
        style={{ height: containerHeight }}
      >
        <div style={{ height: totalHeight, position: "relative" }}>
          <div
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              right: 0,
              transform: `translateY(${offsetY}px)`,
            }}
          >
            {visibleItems.map((item, index) => {
              const actualIndex = startWithOverscan + index;

              // Determine if this item is in viewport or buffer
              const isInViewport =
                actualIndex >= startIndex &&
                actualIndex <= startIndex + visibleCount;
              const isTopBuffer = actualIndex < startIndex;
              const isBottomBuffer = actualIndex > startIndex + visibleCount;

              return (
                <div
                  key={actualIndex}
                  className={`flex items-center px-4 border-b transition-colors
                             ${actualIndex % 2 === 0 ? "bg-gray-50" : "bg-white"}
                             ${isTopBuffer ? "border-l-4 border-l-blue-300" : ""}
                             ${isBottomBuffer ? "border-l-4 border-l-purple-300" : ""}
                             ${isInViewport ? "border-l-4 border-l-green-400" : ""}`}
                  style={{ height: itemHeight }}
                >
                  <span
                    className={`font-bold mr-3 text-sm
                                   ${isInViewport ? "text-green-600" : "text-gray-400"}`}
                  >
                    #{actualIndex}
                  </span>
                  <span
                    className={isInViewport ? "font-medium" : "text-gray-500"}
                  >
                    {item}
                  </span>
                  {isTopBuffer && (
                    <span className="ml-auto text-xs text-blue-600">
                      Top Buffer
                    </span>
                  )}
                  {isBottomBuffer && (
                    <span className="ml-auto text-xs text-purple-600">
                      Bottom Buffer
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Legend */}
      <div className="mt-4 p-4 bg-gray-50 rounded-lg text-sm">
        <h3 className="font-semibold mb-2">Color Legend:</h3>
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 border-l-4 border-l-green-400"></div>
            <span>In Viewport (visible to user)</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 border-l-4 border-l-blue-300"></div>
            <span>Top Buffer (prevents flicker when scrolling up)</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 border-l-4 border-l-purple-300"></div>
            <span>Bottom Buffer (prevents flicker when scrolling down)</span>
          </div>
        </div>
        <p className="mt-3 text-gray-600">
          💡 Overscan buffer prevents blank items during fast scrolling!
        </p>
      </div>
      {/* Debug Info */}
      <div className="mt-4 p-3 bg-blue-50 rounded text-sm space-y-1">
        <p>
          <strong>Scroll:</strong> {Math.round(scrollTop)}px
        </p>
        <p>
          <strong>Viewport Range:</strong> {startIndex} -{" "}
          {startIndex + visibleCount}
        </p>
        <p>
          <strong>Render Range:</strong> {startWithOverscan} - {endWithOverscan}
        </p>
      </div>
    </div>
  );
};

export default SmoothVirtualList;
