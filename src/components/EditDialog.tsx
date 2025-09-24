import {
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Button,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
} from "@mui/material";
import { useState, useEffect } from "react";

interface EditDialogProps {
  open: boolean;
  onClose: () => void;
  onSave: (title: string, priority: "low" | "medium" | "high") => void;
  existingTitles: string[];
  task?: { title: string; priority: "low" | "medium" | "high" };
}

const EditDialog: React.FC<EditDialogProps> = ({
  open,
  onClose,
  onSave,
  existingTitles,
  task,
}) => {
  const [title, setTitle] = useState("");
  const [priority, setPriority] = useState<"" | "low" | "medium" | "high">("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (task) {
      setTitle(task.title);
      setPriority(task.priority);
    }
  }, [task]);

  const handleSave = () => {
    if (!title.trim()) {
      setError("Tên công việc không được để trống");
      return;
    }
    if (existingTitles.includes(title.trim().toLowerCase())) {
      setError("Tên công việc đã tồn tại");
      return;
    }
    if (!priority) {
      setError("Phải chọn độ ưu tiên");
      return;
    }
    setError("");
    onSave(title.trim(), priority);
  };

  return (
    <Dialog open={open} onClose={onClose}>
      <DialogTitle>Sửa công việc</DialogTitle>
      <DialogContent className="flex flex-col gap-4 mt-2">
        <TextField
          label="Tên công việc"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          error={!!error}
          helperText={error}
        />
        <FormControl>
          <InputLabel>Ưu tiên</InputLabel>
          <Select
            value={priority}
            onChange={(e) =>
              setPriority(e.target.value as "low" | "medium" | "high")
            }
          >
            <MenuItem value="low">Thấp</MenuItem>
            <MenuItem value="medium">Trung bình</MenuItem>
            <MenuItem value="high">Cao</MenuItem>
          </Select>
        </FormControl>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Hủy</Button>
        <Button onClick={handleSave} variant="contained">
          Cập nhật
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default EditDialog;
