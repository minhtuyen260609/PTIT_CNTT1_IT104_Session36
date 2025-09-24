import { useEffect, useState, useRef } from "react";
import axios from "axios";
import FilterControls from "./components/FilterControls";
import TaskForm from "./components/TaskForm";
import TaskItem from "./components/TaskItem";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
} from "@mui/material";

interface Task {
  id: string;
  title: string;
  completed: boolean;
  priority: "low" | "medium" | "high";
}

const API_URL = "http://localhost:8080/tasks";

const App = () => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [filters, setFilters] = useState({
    status: "all",
    priority: "all",
    search: "",
  });
  const [loading, setLoading] = useState(false);

  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [editTask, setEditTask] = useState<Task | null>(null);

  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    fetchTasks();
  }, []);

  const fetchTasks = async () => {
    setLoading(true);
    try {
      const res = await axios.get(API_URL);
      setTasks(res.data);
    } catch (err) {
      console.error("Fetch error:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleAdd = async (title: string, priority: "low" | "medium" | "high") => {
    if (!title.trim()) {
      alert("Tên công việc không được để trống");
      return;
    }
    if (tasks.some((t) => t.title.toLowerCase() === title.toLowerCase())) {
      alert("Tên công việc đã tồn tại");
      return;
    }
    if (!priority) {
      alert("Phải chọn độ ưu tiên");
      return;
    }
    try {
      await axios.post(API_URL, {
        id: Date.now().toString(),
        title,
        completed: false,
        priority,
      });
      fetchTasks();
      if (inputRef.current) inputRef.current.focus();
    } catch (err) {
      console.error("Add error:", err);
    }
  };

  const handleToggle = async (id: string) => {
    const task = tasks.find((t) => t.id === id);
    if (!task) return;
    try {
      await axios.put(`${API_URL}/${id}`, { ...task, completed: !task.completed });
      fetchTasks();
    } catch (err) {
      console.error("Toggle error:", err);
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      await axios.delete(`${API_URL}/${deleteId}`);
      setDeleteId(null);
      fetchTasks();
    } catch (err) {
      console.error("Delete error:", err);
    }
  };

  const handleUpdate = async () => {
    if (!editTask) return;
    if (!editTask.title.trim()) {
      alert("Tên công việc không được để trống");
      return;
    }
    if (
      tasks.some(
        (t) =>
          t.title.toLowerCase() === editTask.title.toLowerCase() &&
          t.id !== editTask.id
      )
    ) {
      alert("Tên công việc đã tồn tại");
      return;
    }
    if (!editTask.priority) {
      alert("Phải chọn độ ưu tiên");
      return;
    }
    try {
      await axios.put(`${API_URL}/${editTask.id}`, editTask);
      setEditTask(null);
      fetchTasks();
    } catch (err) {
      console.error("Update error:", err);
    }
  };

  const filteredTasks = tasks.filter((t) => {
    const matchStatus =
      filters.status === "all" ||
      (filters.status === "completed" && t.completed) ||
      (filters.status === "active" && !t.completed);

    const matchPriority = filters.priority === "all" || t.priority === filters.priority;

    const matchSearch = t.title.toLowerCase().includes(filters.search.toLowerCase());

    return matchStatus && matchPriority && matchSearch;
  });

  return (
    <div className="max-w-2xl mx-auto p-6 bg-gray-100 min-h-screen">
      <h1 className="text-2xl font-bold mb-6 text-center">📝 Task Manager</h1>
      <TaskForm onAdd={handleAdd} />
      <FilterControls
        status={filters.status}
        priority={filters.priority}
        search={filters.search}
        onStatusChange={(status) => setFilters({ ...filters, status })}
        onPriorityChange={(priority) => setFilters({ ...filters, priority })}
        onSearchChange={(search) => setFilters({ ...filters, search })}
      />
      {loading ? (
        <p className="text-center mt-4">Đang tải dữ liệu...</p>
      ) : (
        <div>
          {filteredTasks.map((task) => (
            <TaskItem
              key={task.id}
              {...task}
              onToggle={handleToggle}
              onDelete={(id) => setDeleteId(id)}
              // sửa
              onEdit={() => setEditTask(task)}
            />
          ))}
        </div>
      )}

      {/* Modal xác nhận xóa */}
      <Dialog open={!!deleteId} onClose={() => setDeleteId(null)}>
        <DialogTitle>Xác nhận xóa</DialogTitle>
        <DialogActions>
          <Button onClick={() => setDeleteId(null)}>Hủy</Button>
          <Button onClick={handleDelete} color="error">
            Xóa
          </Button>
        </DialogActions>
      </Dialog>

      {/* Modal cập nhật */}
      <Dialog open={!!editTask} onClose={() => setEditTask(null)}>
        <DialogTitle>Cập nhật công việc</DialogTitle>
        <DialogContent className="flex flex-col gap-4 mt-2">
          <TextField
            label="Tên công việc"
            value={editTask?.title || ""}
            onChange={(e) =>
              setEditTask((prev) => (prev ? { ...prev, title: e.target.value } : null))
            }
          />
          <FormControl>
            <InputLabel>Ưu tiên</InputLabel>
            <Select
              value={editTask?.priority || ""}
              onChange={(e) =>
                setEditTask((prev) =>
                  prev ? { ...prev, priority: e.target.value as "low" | "medium" | "high" } : null
                )
              }
            >
              <MenuItem value="low">Thấp</MenuItem>
              <MenuItem value="medium">Trung bình</MenuItem>
              <MenuItem value="high">Cao</MenuItem>
            </Select>
          </FormControl>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setEditTask(null)}>Hủy</Button>
          <Button onClick={handleUpdate} color="primary">
            Cập nhật
          </Button>
        </DialogActions>
      </Dialog>
    </div>
  );
};

export default App;
