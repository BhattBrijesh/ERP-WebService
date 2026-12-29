import React from "react";
import { Box, Button } from "@mui/material";
import FileUploadOutlinedIcon from "@/assets/importIcon.svg";

interface ActionButtonsProps {
  importText?: string;
  addText?: string;
  onImport?: () => void;
  onAdd?: () => void;
}

const ActionButtons: React.FC<ActionButtonsProps> = ({
  importText = "Import",
  addText = "Add New User",
  onImport,
  onAdd,
}) => {
  return (
    <Box sx={{ display: "flex", justifyContent: "flex-end", gap: 2 }}>
      {/* Import button */}
      <Button
        variant="contained"
        disableElevation
        startIcon={<img alt="img" src={FileUploadOutlinedIcon} />}
        onClick={onImport}
        sx={{
          backgroundColor: "#DDECFF",
          color: "#4A4459",
          textTransform: "none",
          fontWeight: 500,
          borderRadius: "8px",
          px: 3,
          py: 1.25,
          "&:hover": { backgroundColor: "#C9DEFF" },
        }}
      >
        {importText}
      </Button>

      {/* Add button */}
      <Button
        variant="contained"
        disableElevation
        onClick={onAdd}
        sx={{
          backgroundColor: "#FFA10A",
          color: "#FFF",
          textTransform: "none",
          fontWeight: 500,
          borderRadius: "8px",
          px: 3,
          py: 1.25,
          "&:hover": { backgroundColor: "#E69100" },
        }}
      >
        + {addText}
      </Button>
    </Box>
  );
};

export default ActionButtons;
