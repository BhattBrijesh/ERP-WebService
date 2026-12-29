import { useMemo } from "react";
import DataTable from "@/Components/ui/DataTable";
import type { Institution } from "@/types/institution";
import { getInstitutionColumns } from "./institutionColumns";

interface InstitutionsTableProps {
  rows: Institution[];
  loading?: boolean;
  onEdit?: (row: Institution) => void;
  onView?: (row: Institution) => void;
}

const noop = () => {};

const InstitutionsTable = ({
  rows,
  loading = false,
  onEdit = noop,
  onView = noop,
}: InstitutionsTableProps) => {
  const columns = useMemo(
    () => getInstitutionColumns({ onEdit, onView }),
    [onEdit, onView],
  );

  return (
    <DataTable
      title="Institutions List"
      columns={columns}
      rows={rows}
      loading={loading}
      getRowId={(r) => r.id}
      emptyText="No institutions found"
    />
  );
};

export default InstitutionsTable;
