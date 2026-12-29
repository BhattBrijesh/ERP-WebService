import { useCallback, useMemo, useState } from "react";
import { generatePath, useNavigate } from "react-router-dom";
import { Box } from "@mui/material";

import { toInstitutionStats } from "@/api/institutionApi";
import ActionButtons from "@/Components/ui/ActionButtons";
import AppPagination from "@/Components/ui/AppPagination";
import FilterSelect from "@/Components/ui/FilterSelect";
import SearchInput from "@/Components/ui/SearchInput";
import { useDebounce } from "@/hooks/useDebounce";
import { useInstitutionList } from "@/hooks/useInstitutions";
import { ROUTES } from "@/routes/paths";
import type { Institution } from "@/types/institution";

import InstitutionStats from "./Components/InstitutionStats";
import InstitutionsTable from "./Components/InstitutionsTable";

const LIMIT = 10;

const STATUS_OPTIONS = [
  { label: "Active", value: "ACTIVE" },
  { label: "Inactive", value: "INACTIVE" },
  { label: "Pending", value: "PENDING" },
];

interface Filters {
  search: string;
  status: string;
}

const INITIAL_FILTERS: Filters = {
  search: "",
  status: "",
};

function Institutions() {
  const navigate = useNavigate();

  const [filters, setFilters] = useState<Filters>(INITIAL_FILTERS);
  const [page, setPage] = useState(1);
  const debouncedSearch = useDebounce(filters.search, 400);

  const { data: list, isLoading } = useInstitutionList({
    page,
    limit: LIMIT,
    search: debouncedSearch.trim() || undefined,
    status: filters.status || undefined,
  });

  const stats = useMemo(
    () => toInstitutionStats(list?.meta.totalInstitutionsOverview),
    [list?.meta.totalInstitutionsOverview],
  );

  const updateFilter = (key: keyof Filters) => (value: string) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
    setPage(1);
  };

  const handleEdit = useCallback(
    (r: Institution) =>
      navigate(generatePath(ROUTES.EDIT_INSTITUTION, { id: r.id })),
    [navigate],
  );

  const handleView = useCallback(
    (r: Institution) =>
      navigate(generatePath(ROUTES.INSTITUTION_DETAILS, { id: r.id })),
    [navigate],
  );

  return (
    <Box sx={{ p: "20px", display: "flex", flexDirection: "column", gap: 2.5 }}>
      <InstitutionStats stats={stats} loading={isLoading} />

      <Box
        sx={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 2 }}
      >
        <SearchInput
          value={filters.search}
          onChange={updateFilter("search")}
          placeholder="Search Institution..."
        />
        <FilterSelect
          placeholder="Status"
          value={filters.status}
          onChange={updateFilter("status")}
          options={STATUS_OPTIONS}
          minWidth={124}
        />

        <Box sx={{ ml: "auto" }}>
          <ActionButtons
            importText="Import"
            addText="Create Institution"
            onImport={() => console.log("import")}
            onAdd={() => navigate("/institutions/create")}
          />
        </Box>
      </Box>

      <InstitutionsTable
        rows={list?.rows ?? []}
        loading={isLoading}
        onEdit={handleEdit}
        onView={handleView}
      />

      {list && (
        <AppPagination
          page={page}
          limit={LIMIT}
          total={list.meta.total}
          totalPages={list.meta.totalPages}
          onPageChange={setPage}
          label="Institutions"
        />
      )}
    </Box>
  );
}

export default Institutions;
