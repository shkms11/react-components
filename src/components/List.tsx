interface ListProps<T> {
  items: T[];
  renderItem: (item: T) => React.ReactNode;
}

function List<T>({ items, renderItem }: ListProps<T>) {
  return (
    <div>
      {items.map((item, idx) => (
        <div key={idx}> {renderItem(item)}</div>
      ))}
    </div>
  );
}
export default List;
