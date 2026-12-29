import { useRef, useState } from "react";
import { Box, Button, Typography } from "@mui/material";
import CloudUploadOutlinedIcon from "@mui/icons-material/CloudUploadOutlined";
import { COLORS } from "./StyledFields";

interface LogoUploadProps {
  onChange: (file: File | null) => void;
  currentUrl?: string | null;
  maxSizeMB?: number;
}

const LogoUpload = ({
  onChange,
  currentUrl,
  maxSizeMB = 2,
}: LogoUploadProps) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [error, setError] = useState("");

  const display = preview ?? currentUrl ?? null;
  const openPicker = () => inputRef.current?.click();

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    if (!["image/png", "image/jpeg"].includes(file.type)) {
      setError("Only PNG or JPG allowed");
      return;
    }
    if (file.size > maxSizeMB * 1024 * 1024) {
      setError(`File must be under ${maxSizeMB}MB`);
      return;
    }

    setError("");
    if (preview) URL.revokeObjectURL(preview);
    setPreview(URL.createObjectURL(file));
    onChange(file);
  };

  return (
    <Box sx={{ flexShrink: 0, width: 195 }}>
      <Box
        onClick={openPicker}
        sx={{
          width: 195,
          height: 190,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 0.5,
          cursor: "pointer",
          borderRadius: 2,
          overflow: "hidden",
          p: display ? 1.5 : 0,
          border: display ? `1px solid ${COLORS.border}` : "1px dashed #cbd5e1",
          bgcolor: display ? "#fff" : "#f8fafc",
        }}
      >
        {display ? (
          <Box
            component="img"
            src={display}
            alt="logo"
            sx={{ width: "100%", height: "100%", objectFit: "contain" }}
          />
        ) : (
          <>
            <CloudUploadOutlinedIcon sx={{ color: "#1e3a8a" }} />
            <Typography sx={{ fontWeight: 600, color: "#1e3a8a" }}>
              Upload Logo
            </Typography>
            <Typography sx={{ fontSize: 11, color: "#64748b" }}>
              PNG, JPG up to {maxSizeMB}MB
            </Typography>
          </>
        )}
      </Box>

      {display && (
        <Button
          onClick={openPicker}
          startIcon={<CloudUploadOutlinedIcon />}
          sx={{
            display: "flex",
            mx: "auto",
            mt: 2,
            px: 2.5,
            py: 1,
            borderRadius: "8px",
            bgcolor: "#E3F0FF",
            color: "#1A4277",
            fontWeight: 500,
            textTransform: "none",
            "&:hover": { bgcolor: "#d3e6fc" },
          }}
        >
          Change Logo
        </Button>
      )}

      {error && (
        <Typography sx={{ fontSize: 12, color: COLORS.error, mt: 0.5 }}>
          {error}
        </Typography>
      )}

      <input
        ref={inputRef}
        type="file"
        accept="image/png,image/jpeg"
        hidden
        onChange={handleFile}
      />
    </Box>
  );
};

export default LogoUpload;
