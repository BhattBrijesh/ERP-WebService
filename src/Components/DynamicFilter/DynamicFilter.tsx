// Components/DynamicFilter/DynamicFilter.tsx
import React, { useMemo, useRef, useState } from "react";
import {
  Autocomplete,
  Box,
  Button,
  MenuItem,
  Stack,
  TextField,
} from "@mui/material";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import dayjs, { type Dayjs } from "dayjs";
import type { ReportFilter } from "@/types/reports";

import SearchIcon from "@mui/icons-material/Search";
import RestartAltIcon from "@mui/icons-material/RestartAlt";

import { isDynamicFilter, type FilterOption } from "@/api/reportFilterApi";
import { useDynamicFilterOptions } from "@/hooks/useDynamicFilterOptions";

interface Props {
  filtersConfig: ReportFilter[];
  initialValues?: Record<string, any>;
  onSearch: (values: Record<string, any>) => void;
  onReset: () => void;
  loading?: boolean;
}

const SEARCH_DEBOUNCE_MS = 300;

const buildDefaults = (filtersConfig: ReportFilter[]) => {
  const defaults: Record<string, any> = {};
  filtersConfig.forEach((f) => {
    if (f.defaultValue !== undefined && f.defaultValue !== "") {
      defaults[f.key] = f.defaultValue;
    }
  });
  return defaults;
};

// Helper to extract text for Autocomplete inputs from initial values
const buildInitialSearch = (initialValues: Record<string, any>) => {
  const initialSearch: Record<string, string> = {};
  Object.keys(initialValues).forEach((key) => {
    if (typeof initialValues[key] === "string" && initialValues[key]) {
      initialSearch[key] = initialValues[key];
    }
  });
  return initialSearch;
};

const DynamicFilters: React.FC<Props> = ({
  filtersConfig = [],
  initialValues = {},
  onSearch,
  onReset,
  loading = false,
}) => {
  const [values, setValues] = useState<Record<string, any>>(() => ({
    ...buildDefaults(filtersConfig),
    ...initialValues,
  }));
  
  // Initialize searchByKey from initialValues
  const [searchByKey, setSearchByKey] = useState<Record<string, string>>(() =>
    buildInitialSearch(initialValues)
  );

  const searchTimersRef = useRef<Record<string, ReturnType<typeof setTimeout>>>(
    {}
  );

  const [prevDeps, setPrevDeps] = useState({ filtersConfig, initialValues });
  if (
    prevDeps.filtersConfig !== filtersConfig ||
    prevDeps.initialValues !== initialValues
  ) {
    setPrevDeps({ filtersConfig, initialValues });
    setValues({ ...buildDefaults(filtersConfig), ...initialValues });
    
    // Sync searchByKey when initialValues changes (e.g. from Recent History)
    setSearchByKey(buildInitialSearch(initialValues));
  }

  const { optionsByKey, loadingByKey } = useDynamicFilterOptions(
    filtersConfig,
    values,
    searchByKey
  );

  /** Update a value, cascade-clear children, cancel pending searches. */
  const handleChange = (key: string, value: any, label?: any) => {
    clearTimeout(searchTimersRef.current[key]);
    
    const childKeys: string[] = [];
    setValues((prev) => {
      const next = { ...prev, [key]: value };
      filtersConfig.forEach((f) => {
        if (f.parent === key) {
          delete next[f.key];
          childKeys.push(f.key);
        }
      });
      return next;
    });

    setSearchByKey((prev) => {
      const next = { ...prev, [key]: label ?? "" };
      childKeys.forEach((k) => {
        clearTimeout(searchTimersRef.current[k]);
        next[k] = "";
      });
      return next;
    });
  };

  /** Debounced update for Autocomplete's input text. */
  const scheduleSearch = (key: string, text: string) => {
    clearTimeout(searchTimersRef.current[key]);
    searchTimersRef.current[key] = setTimeout(() => {
      setSearchByKey((prev) => ({ ...prev, [key]: text }));
    }, SEARCH_DEBOUNCE_MS);
  };

  const handleReset = () => {
    Object.values(searchTimersRef.current).forEach(clearTimeout);
    searchTimersRef.current = {};

    const preserved: Record<string, any> = {};
    Object.keys(initialValues).forEach((k) => {
      if (!filtersConfig.some((f) => f.key === k)) {
        preserved[k] = initialValues[k];
      }
    });

    setValues({ ...preserved, ...buildDefaults(filtersConfig) });
    setSearchByKey({});
    onReset();
  };

  const visibleFilters = useMemo(
    () => filtersConfig.filter((f) => !f.isHidden),
    [filtersConfig]
  );

  const renderFilter = (filter: ReportFilter) => {
    const inputType = (filter.inputType || filter.format || "text").toLowerCase();
    const label = filter.label || filter.key;
    const dynamic = isDynamicFilter(filter);
    const options: FilterOption[] = dynamic
      ? optionsByKey[filter.key] ?? []
      : (filter.options ?? []).map((o: any) => ({
          label: o.label,
          value: o.value,
        }));
    const isLoadingOptions = dynamic && !!loadingByKey[filter.key];
    const sx = { minWidth: 200 };

    switch (inputType) {
      case "select":
      case "multiselect": {
        if (dynamic) {
          return (
            <DynamicSelect
              key={filter.key}
              filter={filter}
              value={
                values[filter.key] ?? (inputType === "multiselect" ? [] : "")
              }
              options={options}
              loading={isLoadingOptions}
              multiple={inputType === "multiselect"}
              searchValue={searchByKey[filter.key] ?? ""}
              onChange={(v, label) => handleChange(filter.key, v, label)}
              onSearchChange={(text) => scheduleSearch(filter.key, text)}
              sx={sx}
            />
          );
        }
        return (
          <TextField
            key={filter.key}
            select
            label={label}
            value={values[filter.key] ?? ""}
            onChange={(e) => handleChange(filter.key, e.target.value)}
            size="small"
            sx={sx}
            required={filter.isMandatory}
          >
            {options.length === 0 && (
              <MenuItem value="" disabled>
                No options
              </MenuItem>
            )}
            {options.map((o) => (
              <MenuItem key={String(o.value)} value={o.value}>
                {o.label}
              </MenuItem>
            ))}
          </TextField>
        );
      }

      case "date":
        return (
          <DatePicker
            key={filter.key}
            label={label}
            value={values[filter.key] ? dayjs(values[filter.key]) : null}
            onChange={(v: Dayjs | null) =>
              handleChange(filter.key, v ? v.format("YYYY-MM-DD") : null)
            }
            slotProps={{
              textField: { size: "small", sx, required: filter.isMandatory },
            }}
          />
        );

      case "daterange":
        return (
          <Stack direction="row" spacing={1} key={filter.key}>
            <DatePicker
              label={`${label} From`}
              value={
                values[filter.key]?.[0] ? dayjs(values[filter.key][0]) : null
              }
              onChange={(v: Dayjs | null) =>
                handleChange(filter.key, [
                  v ? v.format("YYYY-MM-DD") : null,
                  values[filter.key]?.[1] ?? null,
                ])
              }
              slotProps={{ textField: { size: "small", sx: { minWidth: 160 } } }}
            />
            <DatePicker
              label="To"
              value={
                values[filter.key]?.[1] ? dayjs(values[filter.key][1]) : null
              }
              onChange={(v: Dayjs | null) =>
                handleChange(filter.key, [
                  values[filter.key]?.[0] ?? null,
                  v ? v.format("YYYY-MM-DD") : null,
                ])
              }
              slotProps={{ textField: { size: "small", sx: { minWidth: 160 } } }}
            />
          </Stack>
        );

      case "number":
        return (
          <TextField
            key={filter.key}
            type="number"
            label={label}
            value={values[filter.key] ?? ""}
            onChange={(e) => handleChange(filter.key, e.target.value)}
            size="small"
            sx={sx}
            required={filter.isMandatory}
          />
        );

      default:
        return (
          <TextField
            key={filter.key}
            label={label}
            value={values[filter.key] ?? ""}
            onChange={(e) => handleChange(filter.key, e.target.value)}
            size="small"
            sx={sx}
            required={filter.isMandatory}
          />
        );
    }
  };

  return (
    <LocalizationProvider dateAdapter={AdapterDayjs}>
      <Box
        sx={{
          display: "flex",
          flexWrap: "wrap",
          gap: 2,
          alignItems: "center",
        }}
      >
        {visibleFilters.map(renderFilter)}

        <Stack direction="row" spacing={1} sx={{ ml: "auto" }}>
          <Button
            variant="contained"
            startIcon={<RestartAltIcon />}
            onClick={handleReset}
            disabled={loading}
            sx={{
              bgcolor: "#e0f2fe",
              color: "#0369a1",
              boxShadow: "none",
              "&:hover": { bgcolor: "#bae6fd", boxShadow: "none" },
              textTransform: "none",
              fontWeight: 600,
              borderRadius: 1,
            }}
          >
            Reset
          </Button>
          <Button
            variant="contained"
            startIcon={<SearchIcon />}
            onClick={() => onSearch(values)}
            disabled={loading}
            sx={{
              bgcolor: "#f59e0b",
              color: "white",
              boxShadow: "none",
              "&:hover": { bgcolor: "#d97706", boxShadow: "none" },
              textTransform: "none",
              fontWeight: 600,
              borderRadius: 1,
            }}
          >
            Search
          </Button>
        </Stack>
      </Box>
    </LocalizationProvider>
  );
};

/* ------------------------------------------------------------------ */
/* Dynamic select (Autocomplete with server-side search)              */
/* ------------------------------------------------------------------ */

interface DynamicSelectProps {
  filter: ReportFilter;
  value: string | string[];
  options: FilterOption[];
  loading: boolean;
  multiple: boolean;
  searchValue: string;
  onChange: (value: string | string[], label: string | string[]) => void;
  onSearchChange: (text: string) => void;
  sx?: object;
}

const DynamicSelect: React.FC<DynamicSelectProps> = ({
  filter,
  value,
  options,
  loading,
  multiple,
  searchValue,
  onChange,
  onSearchChange,
  sx,
}) => {
  const getOptionKey = (o: FilterOption) => String(o.value);

  if (multiple) {
    // Inject fallback options if the selected values aren't in the loaded API options
    const selected = Array.isArray(value)
      ? value.map(
          (v) =>
            options.find((o) => String(o.value) === String(v)) || {
              label: String(v),
              value: String(v),
            }
        )
      : [];

    return (
      <Autocomplete<FilterOption, true, false, false>
        multiple
        options={options}
        loading={loading}
        value={selected}
        inputValue={searchValue}
        getOptionKey={getOptionKey}
        onChange={(_, next) =>
          onChange(
            next.map((o) => String(o.value)),
            next.map((o) => String(o.label ?? ""))
          )
        }
        onInputChange={(_, text, reason) => {
          if (reason === "input" || reason === "clear") onSearchChange(text);
        }}
        getOptionLabel={(o) => String(o.label ?? "")}
        isOptionEqualToValue={(a, b) => String(a.value) === String(b.value)}
        filterOptions={(x) => x}
        size="small"
        sx={sx}
        renderOption={({ key: _k, ...props }, option) => (
          <li {...props} key={getOptionKey(option)}>
            {option.label}
          </li>
        )}
        renderInput={(params) => (
          <TextField
            {...params}
            label={filter.label || filter.key}
            required={filter.isMandatory}
          />
        )}
      />
    );
  }

  // Inject fallback option if the selected value isn't in the loaded API options
  const selected =
    options.find((o) => String(o.value) === String(value)) ??
    (value ? { label: String(value), value: String(value) } : null);

  return (
    <Autocomplete<FilterOption, false, false, false>
      options={options}
      loading={loading}
      value={selected}
      inputValue={searchValue}
      getOptionKey={getOptionKey}
      onChange={(_, next) =>
        onChange(
          next ? String(next.value) : "",
          next ? String(next.label ?? "") : ""
        )
      }
      onInputChange={(_, text, reason) => {
        if (reason === "input" || reason === "clear") onSearchChange(text);
      }}
      getOptionLabel={(o) => String(o.label ?? "")}
      isOptionEqualToValue={(a, b) => String(a.value) === String(b.value)}
      filterOptions={(x) => x}
      size="small"
      sx={sx}
      renderOption={({ key: _k, ...props }, option) => (
        <li {...props} key={getOptionKey(option)}>
          {option.label}
        </li>
      )}
      renderInput={(params) => (
        <TextField
          {...params}
          label={filter.label || filter.key}
          required={filter.isMandatory}
        />
      )}
    />
  );
};

export default DynamicFilters;