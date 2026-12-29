import React, { useCallback, useRef, useState } from 'react';
import {
  Box,
  Button,
  Chip,
  CircularProgress,
  Dialog,
  DialogContent,
  DialogTitle,
  IconButton,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';

import CloseIcon from '@mui/icons-material/Close';
import DownloadBlue from '../../assets/downloadBlueImg.svg';
import ErrorImg from '../../assets/RedErrorImg.svg';
import CloudIconImg from '../../assets/icon-upload-cloud.svg';

export interface ValidationRecord {
  admissionNo: string;
  studentName: string;
  row: string | number;
  message: string;
}

export interface ValidationResponse {
  errors: ValidationRecord[];
  failedCount: number;
  operation: string;
  results: unknown[];
  totalRows: number;
  validCount: number;
}

export interface ImportStudentsDialogProps {
  open: boolean;
  onClose: () => void;
  onDownloadNewTemplate?: () => void;
  onDownloadUpdateTemplate?: () => void;
  onValidateFile?: (file: File) => Promise<ValidationResponse>;
  onImport?: (file: File) => Promise<void> | void;
  accept?: string;
}

const NAVY = '#17356b';

const Dialogs: React.FC<ImportStudentsDialogProps> = ({
  open,
  onClose,
  onDownloadUpdateTemplate,
  onValidateFile,
  onImport,
  accept = '.xlsx,.xls,.csv',
}) => {
  const inputRef = useRef<HTMLInputElement>(null);

  const [file, setFile] = useState<File | null>(null);
  const [errors, setErrors] = useState<ValidationRecord[] | null>(null);
  const [dragging, setDragging] = useState(false);
  const [validating, setValidating] = useState(false);
  const [importing, setImporting] = useState(false);
  const [validationError, setValidationError] = useState('');

  const reset = () => {
    setFile(null);
    setErrors(null);
    setDragging(false);
    setValidating(false);
    setImporting(false);
    setValidationError('');
  };

  const handleClose = () => {
    reset();
    onClose();
  };

  const handleFile = useCallback(
    async (selected: File | undefined) => {
      if (!selected) return;

      // 1. Set the newly selected file
      setFile(selected);

      // 2. Clear previous validation results immediately
      setErrors(null);
      setValidationError('');

      // 3. Clear previous validation state
      setValidating(false);

      if (!onValidateFile) {
        setErrors([]);
        return;
      }

      try {
        setValidating(true);

        const response = await onValidateFile(selected);

        // 4. Store only the new file's validation results
        setErrors(response.errors ?? []);
      } catch (error) {
        console.error('File validation failed:', error);

        setErrors(null);
        setValidationError('Unable to validate the file. Please try again.');
      } finally {
        setValidating(false);
      }
    },
    [onValidateFile],
  );

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragging(false);
    void handleFile(e.dataTransfer.files?.[0]);
  };

  const handleImport = async () => {
    if (!file || !canImport) return;

    try {
      setImporting(true);
      await onImport?.(file);
      handleClose();
    } catch (error) {
      console.error('Student import failed:', error);
    } finally {
      setImporting(false);
    }
  };

  const hasErrors = !!errors && errors.length > 0;

  const canImport =
    !!file &&
    errors !== null &&
    !hasErrors &&
    !validating &&
    !importing &&
    !validationError;

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      fullWidth
      maxWidth="md"
      slotProps={{
        paper: {
          sx: {
            borderRadius: 3,
          },
        },
      }}
    >
      {/* Header */}
      <DialogTitle
        sx={{
          textAlign: 'center',
          fontWeight: 700,
          fontSize: 18,
          pb: 1,
        }}
      >
        Import Students
        <IconButton
          aria-label="Close"
          onClick={handleClose}
          size="small"
          sx={{
            position: 'absolute',
            right: 12,
            top: 12,
            color: 'text.secondary',
          }}
        >
          <CloseIcon fontSize="small" />
        </IconButton>
      </DialogTitle>

      <DialogContent sx={{ pt: 1 }}>
        <Box
          sx={{
            p: 2,
            mb: 2,
            borderRadius: 2,
            bgcolor: '#eef6ff',
            border: '1px solid #dbeafe',
          }}
        >
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'flex-start',
              gap: 2.5,
              mb: 2,
            }}
          >
            <Box sx={{ flex: 1 }}>
              <Box
                sx={{
                  flex: 1,
                  justifyContent: 'center',
                  alignContent: 'center',
                }}
              >
                <Box
                  sx={{
                    width: 32,
                    height: 32,
                    borderRadius: '50%',
                    backgroundColor: '#BFDBFE',
                    color: '#1565C0',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: 14,
                    fontWeight: 600,
                    marginBottom: '10px',
                  }}
                >
                  1
                </Box>
                <Typography sx={{ fontWeight: 700, fontSize: '14px' }}>
                  1. Download Template
                </Typography>

                <Typography
                  variant="caption"
                  sx={{
                    color: '#6e6e6e',
                    display: 'block',
                    mb: 1.5,
                  }}
                >
                  Download the appropriate template and add your student
                  details.
                </Typography>
              </Box>
            </Box>
            <Box sx={{ flex: 1 }}>
              <Box
                sx={{
                  flex: 1,
                  justifyContent: 'center',
                  alignContent: 'center',
                }}
              >
                <Box
                  sx={{
                    width: 32,
                    height: 32,
                    borderRadius: '50%',
                    backgroundColor: '#BFDBFE',
                    color: '#1565C0',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: 14,
                    fontWeight: 600,
                    marginBottom: '10px',
                  }}
                >
                  2
                </Box>
                <Typography sx={{ fontWeight: 700, fontSize: '14px' }}>
                  2. Fill Student Details
                </Typography>

                <Typography
                  variant="caption"
                  sx={{
                    color: '#6e6e6e',
                    display: 'block',
                    mb: 1.5,
                  }}
                >
                  Enter the student details in the downloaded template.
                </Typography>
              </Box>
            </Box>
            <Box
              sx={{
                flex: 1,
                justifyContent: 'center',
                alignContent: 'center',
              }}
            >
              <Box sx={{ flex: 1 }}>
                <Box
                  sx={{
                    width: 32,
                    height: 32,
                    borderRadius: '50%',
                    backgroundColor: '#BFDBFE',
                    color: '#1565C0',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: 14,
                    fontWeight: 600,
                    marginBottom: '10px',
                  }}
                >
                  3
                </Box>
                <Typography sx={{ fontWeight: 700, fontSize: '14px' }}>
                  3. Upload File
                </Typography>

                <Typography
                  variant="caption"
                  sx={{
                    color: '#6e6e6e',
                    display: 'block',
                    mb: 1.5,
                  }}
                >
                  Updated the completed Excel file,
                </Typography>
              </Box>
            </Box>
            <Box
              sx={{
                flex: 1,
                justifyContent: 'center',
                alignContent: 'center',
              }}
            >
              <Box sx={{ flex: 1 }}>
                <Box
                  sx={{
                    width: 32,
                    height: 32,
                    borderRadius: '50%',
                    backgroundColor: '#BFDBFE',
                    color: '#1565C0',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: 14,
                    fontWeight: 600,
                    marginBottom: '10px',
                  }}
                >
                  4
                </Box>
                <Typography sx={{ fontWeight: 700, fontSize: '14px' }}>
                  4. Import
                </Typography>

                <Typography
                  variant="caption"
                  sx={{
                    color: '#6e6e6e',
                    display: 'block',
                    mb: 1.5,
                  }}
                >
                  Review any error and import the records.
                </Typography>
              </Box>
            </Box>
          </Box>

          <Button
            fullWidth
            variant="outlined"
            startIcon={<img src={DownloadBlue} alt="Download" />}
            onClick={onDownloadUpdateTemplate}
            sx={{
              color: NAVY,
              borderColor: NAVY,
              bgcolor: '#fff',
              textTransform: 'none',
              justifyContent: 'flex',
              textAlign: 'left',
              py: 1,
              px: 2,
              gap: 1,
            }}
          >
            <Box
              sx={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'flex-start',
              }}
            >
              <Typography
                variant="body2"
                sx={{ fontWeight: 600, fontSize: 14 }}
              >
                Download Student Template
              </Typography>
            </Box>
          </Button>
        </Box>

        {/* File upload area */}
        <Box
          role="button"
          tabIndex={0}
          aria-label="Upload student file"
          onClick={() => inputRef.current?.click()}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              inputRef.current?.click();
            }
          }}
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
          sx={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 0.5,
            py: 3,
            mb: 2,
            cursor: 'pointer',
            borderRadius: 2,
            border: '2px dashed',
            borderColor: dragging ? NAVY : '#cbd5e1',
            bgcolor: dragging ? '#eef6ff' : '#fafafa',
            transition: 'all .15s ease',
            '&:focus-visible': {
              outline: `2px solid ${NAVY}`,
            },
          }}
        >
          <input
            ref={inputRef}
            type="file"
            hidden
            accept={accept}
            onChange={(e) => {
              void handleFile(e.target.files?.[0]);
              e.target.value = '';
            }}
          />

          {validating ? (
            <CircularProgress size={28} />
          ) : (
            <img src={CloudIconImg} alt="Upload file" />
          )}

          <Typography sx={{ fontWeight: 600, fontSize: 14 }}>
            {file ? file.name : 'Drag and Drop your file here'}
          </Typography>

          <Typography variant="caption" color="text.secondary">
            {validating
              ? 'Validating file...'
              : file
                ? 'Click to choose a different file'
                : 'or Click to browse'}
          </Typography>
        </Box>

        {/* Validation request error */}
        {validationError && (
          <Typography color="error" variant="body2" sx={{ mb: 2 }}>
            {validationError}
          </Typography>
        )}

        {/* Validation results */}
        {errors !== null && (
          <Paper
            variant="outlined"
            sx={{
              borderRadius: 2,
              overflow: 'hidden',
            }}
          >
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 1,
                p: 2,
              }}
            >
              <Box>
                <Typography
                  sx={{
                    color: '#000',
                    fontWeight: 900,
                    fontSize: 14,
                  }}
                >
                  Validation Results
                </Typography>

                <Typography variant="caption" color="text.secondary">
                  {hasErrors
                    ? 'Please review the following records before proceeding.'
                    : 'No issues found. You can proceed with the import.'}
                </Typography>
              </Box>

              {hasErrors && (
                <Chip
                  icon={<img src={ErrorImg} alt="Error" />}
                  label={`${errors.length} records have errors`}
                  size="small"
                  sx={{
                    color: 'error.main',
                    bgcolor: '#fdecec',
                    border: '1px solid #f5c2c2',
                    flexShrink: 0,
                    '& .MuiChip-icon': {
                      color: 'error.main',
                    },
                  }}
                />
              )}
            </Box>

            {/* Error table */}
            {hasErrors && (
              <TableContainer sx={{ maxHeight: 220 }}>
                <Table size="medium" stickyHeader>
                  <TableHead>
                    <TableRow>
                      {[
                        'ADMISSION NO.',
                        'STUDENT NAME',
                        'ROW NO.',
                        'ERROR',
                      ].map((heading) => (
                        <TableCell
                          key={heading}
                          sx={{
                            bgcolor: '#f1f5f9',
                            fontWeight: 600,
                            fontSize: 11,
                            color: 'text.secondary',
                          }}
                        >
                          {heading}
                        </TableCell>
                      ))}
                    </TableRow>
                  </TableHead>

                  <TableBody>
                    {errors.map((record, index) => (
                      <TableRow
                        key={`${record.admissionNo}-${record.row}-${index}`}
                      >
                        <TableCell sx={{ fontSize: 12 }}>
                          {record.admissionNo || '-'}
                        </TableCell>

                        <TableCell sx={{ fontSize: 12 }}>
                          {record.studentName || '-'}
                        </TableCell>

                        <TableCell sx={{ fontSize: 12 }}>
                          {record.row ?? '-'}
                        </TableCell>

                        <TableCell
                          sx={{
                            fontSize: 12,
                            color: 'error.main',
                          }}
                        >
                          {record.message || '-'}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            )}
          </Paper>
        )}

        {/* Footer buttons */}
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'center',
            gap: 2,
            mt: 3,
            mb: 1,
          }}
        >
          <Button
            variant="outlined"
            onClick={handleClose}
            sx={{
              minWidth: 110,
              textTransform: 'none',
              color: NAVY,
              borderColor: NAVY,
            }}
          >
            Cancel
          </Button>

          <Button
            variant="contained"
            disabled={!canImport}
            onClick={handleImport}
            sx={{
              color: '#fff',
              minWidth: 110,
              textTransform: 'none',
              bgcolor: NAVY,
              '&:hover': {
                bgcolor: '#10284f',
              },
            }}
          >
            {importing ? (
              <CircularProgress size={20} color="inherit" />
            ) : (
              'Proceed'
            )}
          </Button>
        </Box>
      </DialogContent>
    </Dialog>
  );
};

export default Dialogs;
