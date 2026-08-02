import React, { useState, useRef, useCallback, useMemo } from "react";

interface VirtualListProps {
  items: string[];
  itemHeight: number;
  containerHeight: number;
  overscan?: number;
}

const VirtualList: React.FC<VirtualListProps> = ({
  items,
  itemHeight,
  containerHeight,
  overscan = 3,
}) => {
  const [scrollTop, setScrollTop] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);

  const totalHeight = items.length * itemHeight;

  // Calculate which items to render
  const { startIndex, endIndex, offsetY } = useMemo(() => {
    const start = Math.floor(scrollTop / itemHeight);
    const visibleCount = Math.ceil(containerHeight / itemHeight);

    const startWithOverscan = Math.max(0, start - overscan);
    const endWithOverscan = Math.min(
      items.length - 1,
      start + visibleCount + overscan,
    );

    const offset = startWithOverscan * itemHeight;

    return {
      startIndex: startWithOverscan,
      endIndex: endWithOverscan,
      offsetY: offset,
    };
  }, [scrollTop, itemHeight, containerHeight, items.length, overscan]);

  const visibleItems = useMemo(() => {
    return items.slice(startIndex, endIndex + 1);
  }, [items, startIndex, endIndex]);

  const handleScroll = useCallback((e: React.UIEvent<HTMLDivElement>) => {
    const { scrollTop } = e.currentTarget;
    setScrollTop(scrollTop);
  }, []);

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <h2 className="text-2xl font-bold mb-4 text-gray-800">
        Virtual Scrolling List
      </h2>

      {/* Stats Bar with Tailwind */}
      <div
        className="flex gap-4 mb-4 p-4 bg-gradient-to-r from-purple-50 to-blue-50 
                      rounded-lg border border-purple-200"
      >
        <div className="flex-1">
          <p className="text-xs text-gray-600 uppercase tracking-wide">
            Total Items
          </p>
          <p className="text-2xl font-bold text-purple-600">
            {items.length.toLocaleString()}
          </p>
        </div>
        <div className="flex-1">
          <p className="text-xs text-gray-600 uppercase tracking-wide">
            Rendering
          </p>
          <p className="text-2xl font-bold text-blue-600">
            {visibleItems.length}
          </p>
        </div>
        <div className="flex-1">
          <p className="text-xs text-gray-600 uppercase tracking-wide">
            Performance
          </p>
          <p className="text-2xl font-bold text-green-600">
            {((visibleItems.length / items.length) * 100).toFixed(2)}%
          </p>
        </div>
      </div>

      {/* Scrollable Container with Tailwind */}
      <div
        ref={containerRef}
        onScroll={handleScroll}
        className="border-2 border-gray-300 rounded-xl overflow-auto relative 
                   shadow-lg bg-white"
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
              const actualIndex = startIndex + index;
              return (
                <div
                  key={actualIndex}
                  className={`flex items-center px-6 border-b border-gray-200 
                             transition-colors hover:bg-blue-50
                             ${actualIndex % 2 === 0 ? "bg-gray-50" : "bg-white"}`}
                  style={{ height: itemHeight }}
                >
                  <span className="font-bold mr-4 text-gray-400 text-sm w-16">
                    #{actualIndex}
                  </span>
                  <span className="text-gray-800">{item}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Debug Info with Tailwind */}
      <div
        className="mt-4 p-4 bg-gray-50 rounded-lg border border-gray-200 
                      font-mono text-xs space-y-2"
      >
        <div className="flex justify-between">
          <span className="text-gray-600">Scroll Position:</span>
          <span className="font-semibold text-gray-900">
            {Math.round(scrollTop)}px
          </span>
        </div>
        <div className="flex justify-between">
          <span className="text-gray-600">Visible Range:</span>
          <span className="font-semibold text-gray-900">
            {startIndex} - {endIndex}
          </span>
        </div>
        <div className="flex justify-between">
          <span className="text-gray-600">Item Height:</span>
          <span className="font-semibold text-gray-900">{itemHeight}px</span>
        </div>
      </div>
    </div>
  );
};

// Demo component
const VirtualListDemo: React.FC = () => {
  const items = useMemo(() => {
    return Array.from(
      { length: 10000 },
      (_, i) => `Item ${i + 1} - ${Math.random().toString(36).substring(7)}`,
    );
  }, []);

  return (
    <VirtualList
      items={items}
      itemHeight={50}
      containerHeight={500}
      overscan={5}
    />
  );
};

export default VirtualListDemo;
