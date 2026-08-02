import React, { useState, useEffect, useCallback } from "react";

// Interfaces
interface Todo {
  id: string;
  text: string;
  completed: boolean;
}

interface TodoState {
  todos: Todo[];
}

interface HistoryState {
  past: TodoState[];
  present: TodoState;
  future: TodoState[];
}

// Helper: Generate unique IDs
const generateId = () => `${Date.now()}-${Math.random()}`;

const TodoListWithUndo: React.FC = () => {
  // Initialize state with history structure
  const [state, setState] = useState<HistoryState>({
    past: [],
    present: { todos: [] },
    future: [],
  });

  const [inputValue, setInputValue] = useState("");

  // Extract current todos
  const { past, present, future } = state;
  const { todos } = present;

  // Add new state to history (for actions that modify todos)
  const addToHistory = useCallback((newPresent: TodoState) => {
    setState((prevState) => ({
      past: [...prevState.past, prevState.present], // Save current to past
      present: newPresent, // Set new current
      future: [], // Clear future (new timeline)
    }));
  }, []);

  // Action: Add Todo
  const addTodo = useCallback(() => {
    if (!inputValue.trim()) return;

    const newTodo: Todo = {
      id: generateId(),
      text: inputValue,
      completed: false,
    };

    addToHistory({
      todos: [...todos, newTodo],
    });

    setInputValue(""); // Clear input
  }, [inputValue, todos, addToHistory]);

  // Action: Toggle Todo
  const toggleTodo = useCallback(
    (id: string) => {
      const updatedTodos = todos.map((todo) =>
        todo.id === id ? { ...todo, completed: !todo.completed } : todo,
      );

      addToHistory({ todos: updatedTodos });
    },
    [todos, addToHistory],
  );

  // Action: Delete Todo
  const deleteTodo = useCallback(
    (id: string) => {
      const updatedTodos = todos.filter((todo) => todo.id !== id);
      addToHistory({ todos: updatedTodos });
    },
    [todos, addToHistory],
  );

  // Action: Undo
  const undo = useCallback(() => {
    if (past.length === 0) return;

    const previous = past[past.length - 1];
    const newPast = past.slice(0, past.length - 1);

    setState({
      past: newPast,
      present: previous,
      future: [present, ...future], // Move current to future
    });
  }, [past, present, future]);

  // Action: Redo
  const redo = useCallback(() => {
    if (future.length === 0) return;

    const next = future[0];
    const newFuture = future.slice(1);

    setState({
      past: [...past, present], // Move current to past
      present: next,
      future: newFuture,
    });
  }, [past, present, future]);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Ctrl+Z or Cmd+Z for Undo
      if ((e.ctrlKey || e.metaKey) && e.key === "z" && !e.shiftKey) {
        e.preventDefault();
        undo();
      }
      // Ctrl+Shift+Z or Cmd+Shift+Z for Redo
      if ((e.ctrlKey || e.metaKey) && e.key === "z" && e.shiftKey) {
        e.preventDefault();
        redo();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [undo, redo]);

  const canUndo = past.length > 0;
  const canRedo = future.length > 0;

  return (
    <div style={{ padding: "20px", maxWidth: "600px", margin: "0 auto" }}>
      <h2>Todo List with Undo/Redo</h2>

      {/* Input Section */}
      <div style={{ display: "flex", gap: "10px", marginBottom: "20px" }}>
        <input
          type="text"
          placeholder="Add a new todo..."
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyPress={(e) => e.key === "Enter" && addTodo()}
          style={{
            flex: 1,
            padding: "10px",
            fontSize: "16px",
            border: "2px solid #ddd",
            borderRadius: "4px",
          }}
        />
        <button
          onClick={addTodo}
          style={{
            padding: "10px 20px",
            fontSize: "16px",
            backgroundColor: "#4CAF50",
            color: "white",
            border: "none",
            borderRadius: "4px",
            cursor: "pointer",
          }}
        >
          Add
        </button>
      </div>

      {/* Undo/Redo Controls */}
      <div style={{ display: "flex", gap: "10px", marginBottom: "20px" }}>
        <button
          onClick={undo}
          disabled={!canUndo}
          style={{
            padding: "8px 16px",
            backgroundColor: canUndo ? "#2196F3" : "#ccc",
            color: "white",
            border: "none",
            borderRadius: "4px",
            cursor: canUndo ? "pointer" : "not-allowed",
          }}
        >
          ⟲ Undo
        </button>
        <button
          onClick={redo}
          disabled={!canRedo}
          style={{
            padding: "8px 16px",
            backgroundColor: canRedo ? "#2196F3" : "#ccc",
            color: "white",
            border: "none",
            borderRadius: "4px",
            cursor: canRedo ? "pointer" : "not-allowed",
          }}
        >
          ⟳ Redo
        </button>
        <span style={{ padding: "8px", color: "#666" }}>
          Past: {past.length} | Future: {future.length}
        </span>
      </div>

      {/* Todo List */}
      {todos.length === 0 ? (
        <p style={{ textAlign: "center", color: "#999" }}>
          No todos yet. Add one above!
        </p>
      ) : (
        <ul style={{ listStyle: "none", padding: 0 }}>
          {todos.map((todo) => (
            <li
              key={todo.id}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "10px",
                padding: "12px",
                marginBottom: "8px",
                border: "1px solid #eee",
                borderRadius: "4px",
                backgroundColor: todo.completed ? "#f0f0f0" : "white",
              }}
            >
              <input
                type="checkbox"
                checked={todo.completed}
                onChange={() => toggleTodo(todo.id)}
                style={{ width: "20px", height: "20px", cursor: "pointer" }}
              />
              <span
                style={{
                  flex: 1,
                  textDecoration: todo.completed ? "line-through" : "none",
                  color: todo.completed ? "#999" : "#333",
                }}
              >
                {todo.text}
              </span>
              <button
                onClick={() => deleteTodo(todo.id)}
                style={{
                  padding: "4px 12px",
                  backgroundColor: "#f44336",
                  color: "white",
                  border: "none",
                  borderRadius: "4px",
                  cursor: "pointer",
                }}
              >
                Delete
              </button>
            </li>
          ))}
        </ul>
      )}

      {/* Keyboard Shortcut Hint */}
      <p style={{ fontSize: "12px", color: "#999", marginTop: "20px" }}>
        💡 Tip: Use Ctrl+Z to undo, Ctrl+Shift+Z to redo
      </p>
    </div>
  );
};

export default TodoListWithUndo;
