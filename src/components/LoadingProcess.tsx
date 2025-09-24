import { CircularProgress } from "@mui/material";

function LoadingProcess() {
  return (
    <div className="fixed bg-black/60 inset-0 flex justify-center items-center z-50">
      <CircularProgress size={70} />
    </div>
  );
}

export default LoadingProcess;
