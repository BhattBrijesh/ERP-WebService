import { useRef, useState } from "react";
import { Box, Button, IconButton, Typography } from "@mui/material";
import CloudUploadOutlinedIcon from "@mui/icons-material/CloudUploadOutlined";
import CloseIcon from "@mui/icons-material/Close";
import { COLORS } from "./StyledFields";

interface FileUploadRowProps {
  label: string;
  file: File | null;
  onChange: (file: File | null) => void;
  accept?: string;
  maxSizeMB?: number;
}

const FileUploadRow = ({
  label,
  file,
  onChange,
  accept = ".pdf,.jpg,.jpeg,.png",
  maxSizeMB = 2,
}: FileUploadRowProps) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState("");

  const handlePick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const picked = e.target.files?.[0];
    e.target.value = ""; // same file dobara choose ho sake
    if (!picked) return;

    if (picked.size > maxSizeMB * 1024 * 1024) {
      setError(`File must be under ${maxSizeMB}MB`);
      return;
    }
    setError("");
    onChange(picked);
  };

  return (
    <Box
      sx={{
        py: 1.25,
        borderBottom: "1px solid #F1F5F9",
        "&:last-of-type": { borderBottom: "none" },
      }}
    >
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <Typography sx={{ fontSize: 13, color: COLORS.text }}>
          {label}
        </Typography>

        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          {file && (
            <>
              <Typography
                sx={{
                  fontSize: 12,
                  color: "#16A34A",
                  maxWidth: 200,
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  whiteSpace: "nowrap",
                }}
              >
                {file.name}
              </Typography>
              <IconButton size="small" onClick={() => onChange(null)}>
                <CloseIcon sx={{ fontSize: 16 }} />
              </IconButton>
            </>
          )}
          <Button
            size="small"
            startIcon={<CloudUploadOutlinedIcon fontSize="small" />}
            onClick={() => inputRef.current?.click()}
            sx={{
              textTransform: "none",
              color: "#1A4277",
              fontSize: 13,
              fontWeight: 500,
              "&:hover": { bgcolor: "#EFF6FF" },
            }}
          >
            {file ? "Change" : "Upload"}
          </Button>
        </Box>
      </Box>

      {error && (
        <Typography sx={{ fontSize: 12, color: COLORS.error, mt: 0.5 }}>
          {error}
        </Typography>
      )}

      <input
        ref={inputRef}
        type="file"
        accept={accept}
        hidden
        onChange={handlePick}
      />
    </Box>
  );
};

export default FileUploadRow;
