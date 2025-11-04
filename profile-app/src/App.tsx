import { useEffect, useState } from "react";

type User = {
  name?: string;
  email?: string;
};

type Todo = {
  title: string;
  status: "completed" | "inProgress" | "pending";
};

export default function App() {
  const [user, setUser] = useState<User>({});
  const [todos, setTodos] = useState<Todo[]>([]);
  const [loading, setLoading] = useState(true);

  // 👂 Listen for messages from parent (Next.js container)
  useEffect(() => {
    const onMessage = (e: MessageEvent) => {
      // For security: only accept messages from your main app
      // if (e.origin !== "http://localhost:3000") return;

      const { type, payload } = e.data || {};

      if (type === "INIT_USER") {
        setUser(payload);
        setLoading(false);
      }

      if (type === "INIT_DATA") {
        setUser(payload.user);
        setTodos(payload.todos);
        setLoading(false);
      }
    };

    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, []);

  // 🔁 Tell parent to refresh todos
  const askParentToRefreshTodos = () => {
    window.parent.postMessage(
      { type: "REQUEST_TODOS_REFRESH" },
      "http://localhost:3000"
    );
  };

  // ⏳ Show loading state
  if (loading) {
    return (
      <div className="w-screen h-screen flex items-center justify-center text-gray-400 bg-gray-900">
        Loading profile...
      </div>
    );
  }

  const handleTaskCounts = (type: string) => {
    return todos.filter((t) => t.status.toLowerCase().trim() === type).length;
  };
  console.log("first");

  return (
    <div className="w-screen h-screen p-6 bg-gray-900 text-white flex items-center justify-center">
      <div className="max-w-md w-full bg-gray-800 p-6 rounded-2xl shadow-lg text-center">
        <h2 className="text-2xl font-bold">{user.name || "Guest"}</h2>
        <p className="text-sm text-gray-400">{user.email || "not logged in"}</p>

        <div className="mt-6 grid grid-cols-3 gap-3">
          <div className="bg-green-700 p-3 rounded">
            <p className="text-2xl font-bold">
              {handleTaskCounts("completed")}
            </p>
            <div className="text-xs">Done</div>
          </div>
          <div className="bg-yellow-600 p-3 rounded">
            <p className="text-2xl font-bold">
              {" "}
              {handleTaskCounts("inProgress")}
            </p>
            <div className="text-xs">In Progress</div>
          </div>
          <div className="bg-red-700 p-3 rounded">
            <p className="text-2xl font-bold"> {handleTaskCounts("pending")}</p>
            <div className="text-xs">Pending</div>
          </div>
        </div>

        <div className="flex gap-2 justify-center">
          <button
            className="mt-5 px-5 py-2 bg-blue-600 rounded-lg hover:bg-blue-500 transition-all"
            onClick={askParentToRefreshTodos}
          >
            Refresh Todos 🔄
          </button>
          <button
            onClick={() => {
              setTodos([]);
              localStorage.removeItem("todos");

              window.parent.postMessage(
                { type: "CLEAR_ALL_TODOS", from: "profile" },
                "*"
              );
            }}
            className="bg-red-500 text-white px-4 py-2 rounded mt-4"
          >
            Remove All Tasks
          </button>
        </div>
      </div>
    </div>
  );
}
