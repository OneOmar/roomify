import { useState, useRef, useEffect } from "react";
import { useOutletContext } from "react-router";
import { CheckCircle2, ImageIcon, UploadIcon } from "lucide-react";
import {
  PROGRESS_INTERVAL_MS,
  PROGRESS_STEP,
  REDIRECT_DELAY_MS,
} from "../lib/constants";

interface UploadProps {
  onComplete?: (data: string) => void;
}

const Upload = ({ onComplete }: UploadProps) => {
  const [file, setFile] = useState<File | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [progress, setProgress] = useState(0);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const { isSignedIn } = useOutletContext<AuthContext>();

  // Cleanup interval on unmounting
  useEffect(() => {
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, []);

  const processFile = (selectedFile: File) => {
    if (!isSignedIn) return;

    setFile(selectedFile);
    setProgress(0);

    const reader = new FileReader();
    reader.onload = (e) => {
      const base64Data = e.target?.result as string;

      // Start progress incrementing
      intervalRef.current = setInterval(() => {
        setProgress((prev) => {
          const nextProgress = prev + PROGRESS_STEP;
          if (nextProgress >= 100) {
            if (intervalRef.current) clearInterval(intervalRef.current);
            
            // Wait for REDIRECT_DELAY_MS then call onComplete
            setTimeout(() => {
              onComplete?.(base64Data);
            }, REDIRECT_DELAY_MS);
            
            return 100;
          }
          return nextProgress;
        });
      }, PROGRESS_INTERVAL_MS);
    };

    reader.readAsDataURL(selectedFile);
  };

  // Handle file selection
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      processFile(selectedFile);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    if (!isSignedIn) return;
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);

    if (!isSignedIn) return;

    const droppedFile = e.dataTransfer.files?.[0];
    if (droppedFile && droppedFile.type.startsWith("image/")) {
      processFile(droppedFile);
    }
  };

  const isUploading = file && progress < 100;

  return (
    <div className="upload">
      {!file ? (
        // Upload area (before file selection)
        <div
          className={`dropzone ${isDragging ? "is-dragging" : ""}`}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
        >
          <input
            type="file"
            className="drop-input"
            accept="image/*"
            disabled={!isSignedIn}
            onChange={handleFileChange}
          />

          <div className="drop-content">
            <div className="drop-icon">
              <UploadIcon size={20} />
            </div>

            <p>
              {isSignedIn
                ? "Drop file or click to upload"
                : "Sign in to upload"}
            </p>

            <p className="help">Max size: 50MB</p>
          </div>
        </div>
      ) : (
        // Upload progress / status
        <div className="upload-status">
          <div className="status-content">
            <div className="status-icon">
              {isUploading ? (
                <ImageIcon className="image" />
              ) : (
                <CheckCircle2 className="check" />
              )}
            </div>

            {/* File name */}
            <h3>{file.name}</h3>

            {/* Progress bar */}
            <div className="progress">
              <div
                className="progress-bar"
                style={{ width: `${progress}%` }}
              />

              <p className="status-text">
                {isUploading
                  ? `Uploading ${Math.round(progress)}%`
                  : "Upload complete"}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Upload;