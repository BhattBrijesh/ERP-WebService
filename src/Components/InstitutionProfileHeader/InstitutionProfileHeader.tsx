import { Box, Typography, Select, MenuItem } from '@mui/material';
import InstitutionDetails from '../InstitutionDetails/InstitutionDetails';
import { StyledMUButton } from '../ui/StyledButton';
import FileUploadOutlinedIcon from '@mui/icons-material/FileUploadOutlined';
import type { InstitutionOverviewPayload } from '@/types/institution';

type Institution = InstitutionOverviewPayload['institution'];
type Branch = InstitutionOverviewPayload['branches'][number];

interface Props {
  institution: Institution;
  branches: Branch[];
  selectedBranchId?: string;
  onBranchChange?: (id: string) => void;
  onImport?: () => void;
  onAddBranch?: () => void;
  hasBranches?: boolean;
}

function InstitutionProfileHeader({
  institution,
  branches,
  selectedBranchId,
  onBranchChange,
  onImport,
  onAddBranch,
  hasBranches,
}: Props) {
  const selectedBranch = branches.find((b) => b.id === selectedBranchId);
  const mainBranch = branches.find((b) => b.isMainBranch);

  const institutionType =
    selectedBranch?.type ?? mainBranch?.type ?? branches[0]?.type ?? '';
  return (
    <Box
      sx={{
        width: '100%',
        minHeight: { xs: 'auto', md: '118px' },
        px: { xs: 2, sm: 3, md: 4 },
        py: 2,
        boxSizing: 'border-box',
        borderBottom: '1px dashed rgba(0,0,0,0.1)',
      }}
    >
      <Box
        sx={{
          display: 'flex',
          flexDirection: { xs: 'column', md: 'row' },
          justifyContent: 'space-between',
          alignItems: 'flex-start',
          gap: { xs: 2, md: 3 },
        }}
      >
        {/* Left */}
        <Box sx={{ minWidth: 0, flex: 1 }}>
          <Typography
            sx={{
              fontSize: { xs: '20px', md: '24px' },
              fontWeight: 700,
              color: '#1E293B',
              lineHeight: 1.2,
            }}
          >
            Institution Profile
          </Typography>

          <Typography
            sx={{
              fontSize: { xs: '12px', md: '14px' },
              color: 'rgba(100,116,139,1)',
              mt: 0.5,
            }}
          >
            Home &lt; Institution Profile
          </Typography>

          <Box
            sx={{
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              columnGap: { xs: 3, md: 6 },
              rowGap: 1.5,
              mt: { xs: 2, md: 3 },
            }}
          >
            <InstitutionDetails
              title="Institution Name:"
              description={institution.name}
            />
            <InstitutionDetails
              title="Institution Code:"
              description={institution.code}
            />

            {
              institutionType && (
                <InstitutionDetails
                  title="Institution Type:"
                  description={institutionType}
                />
              )
            }
          </Box>
        </Box>

        {/* Right */}
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 1,
            alignSelf: { xs: 'flex-start', md: 'flex-end' },
            flexWrap: 'wrap',
          }}
        >
          <Select
            size="small"
            value={selectedBranchId ?? ''}
            onChange={(e) => onBranchChange?.(e.target.value as string)}
            displayEmpty
            sx={{
              minWidth: 140,
              height: 40,
              backgroundColor: '#FFFFFF',
              fontSize: 13,
              fontWeight: 500,
              borderRadius: '8px',
              '& .MuiOutlinedInput-notchedOutline': {
                borderColor: 'rgba(226,232,240,1)',
              },
              '&:hover .MuiOutlinedInput-notchedOutline': {
                borderColor: '#CBD5E1',
              },
              '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                borderColor: '#1A4277',
              },
            }}
          >
            {branches.length === 0 && (
              <MenuItem value="" disabled>
                No branches
              </MenuItem>
            )}
            {branches.map((b) => (
              <MenuItem key={b.id} value={b.id} sx={{ fontSize: 13 }}>
                {b.name}
                {b.isMainBranch ? ' (Main)' : ''}
              </MenuItem>
            ))}
          </Select>

          <StyledMUButton
            title="Import"
            icon={FileUploadOutlinedIcon}
            bgColor="#DBEAFE"
            textColor="#334155"
            onClick={onImport}
            sx={{ minWidth: '103px', height: '40px', fontSize: 12 }}
          />

          <StyledMUButton
            title={!hasBranches ? '+Create Branch' : '+Add Branch'}
            variant="outlined"
            bgColor="#FFA500"
            textColor="#FFFFFF"
            onClick={onAddBranch}
            sx={{ minWidth: '121px', height: '40px', fontSize: '13px' }}
          />
        </Box>
      </Box>
    </Box>
  );
}

export default InstitutionProfileHeader;
