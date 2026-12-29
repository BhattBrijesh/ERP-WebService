import { Avatar, Box } from '@mui/material';

import type { Column } from '@/Components/ui/DataTable';
import IconAction from '@/Components/ui/IconAction';
import StatusChip from '@/Components/ui/StatusChip';
import { INSTITUTION_ACTION_ICON } from '@/Constant/Institution';
import type { Institution } from '@/types/institution';

interface Handlers {
  onEdit: (row: Institution) => void;
  onView: (row: Institution) => void;
}

export const getInstitutionColumns = ({
  onEdit,
  onView,
}: Handlers): Column<Institution>[] => [
  {
    key: 'name',
    header: 'Institution',
    render: (r) => (
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 1.5,
          fontWeight: 500,
        }}
      >
        <Avatar
          src={r.logo ?? undefined}
          variant="rounded"
          sx={{ width: 24, height: 24 }}
        />
        {r.name}
      </Box>
    ),
  },
  { key: 'code', header: 'Code', render: (r) => r.code },
  {
    key: 'institutionType',
    header: 'Institution Type',
    render: (r) =>
      r.branches?.find((b) => b.isMainBranch)?.type ?? r.type ?? '-',
  },
  { key: 'board', header: 'Board/Affiliation', render: (r) => r.board },
  { key: 'website', header: 'Website', render: (r) => r.website },
  // {
  //   key: "students",
  //   header: "Students",
  //   render: (r) =>
  //     r.students != null ? r.students.toLocaleString("en-IN") : "",
  // },
  { key: 'updatedOn', header: 'Updated On', render: (r) => r.updatedOn },
  {
    key: 'status',
    header: 'Status',
    render: (r) => <StatusChip status={r.status} />,
  },
  {
    key: 'actions',
    header: 'Actions',
    align: 'center',
    render: (r) => (
      <Box sx={{ display: 'flex', gap: 1, justifyContent: 'center' }}>
        <IconAction
          icon={INSTITUTION_ACTION_ICON.edit}
          alt="Edit"
          onClick={() => onEdit(r)}
        />
        <IconAction
          icon={INSTITUTION_ACTION_ICON.view}
          alt="View"
          onClick={() => onView(r)}
        />
      </Box>
    ),
  },
];
