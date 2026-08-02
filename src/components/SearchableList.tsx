import React, { useState, useMemo, useCallback } from "react";

const SearchableList: React.FC = () => {
  const [search, setSearch] = useState<string>("");
  const items = useMemo(
    () => Array.from({ length: 1000 }, (_, i) => `Item ${i + 1}`),
    [],
  );

  const filteredItems = useMemo(
    () =>
      items.filter((item) => item.toLowerCase().includes(search.toLowerCase())),
    [items, search],
  );

  const handleSearch = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    setSearch(e.target.value);
  }, []);

  return (
    <div>
      <input value={search} onChange={handleSearch} placeholder="Search..." />
      <div>
        {filteredItems.slice(0, 50).map((item) => (
          <div key={item}>{item}</div>
        ))}
      </div>
    </div>
  );
};
export default SearchableList;
