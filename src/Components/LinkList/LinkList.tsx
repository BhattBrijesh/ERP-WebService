import { useState } from "react";
import { Box, Tabs, Tab, Typography } from "@mui/material";
import BankDetailTable from "./tabs/BankDetailTable";
import OverviewTab from "./tabs/OverviewTab";
import StudentsTab from "./tabs/StudentsTab";
import ClassesTab from "./tabs/ClassesTab";

import type { InstitutionOverviewPayload } from "@/types/institution";
import AcademicSessionsTab from "./tabs/AcademicSessionsTab";
import EmployeeTab from "./tabs/EmployeeTab";
import FeeStructureTable from "./tabs/FeeStructureTable";

const list = [
  "Overview",
  "Academic Sessions",
  "Employee",
  "Classes",
  "Students",
  "Bank Details",
  "Fee Structures",
  "Charge Settings",
  "Activity",
] as const;

type TabLabel = (typeof list)[number];

const BRANCH_REQUIRED_TABS: readonly TabLabel[] = [
  "Academic Sessions",
  "Employee",
  "Classes",
  "Students",
  "Bank Details",
  "Fee Structures",
  "Charge Settings",
];

interface Props {
  institution: InstitutionOverviewPayload["institution"];
  overview: InstitutionOverviewPayload["overview"];
  branches: InstitutionOverviewPayload["branches"];
  selectedBranchId?: string;
  selectedBranchName?: string;
  branchType?: string;
  onAddBranch?: () => void;
}

function LinkList({
  institution,
  overview,
  branches,
  selectedBranchId,
  selectedBranchName,
  branchType,
}: Props) {
  const [value, setValue] = useState<number>(0);

  const hasBranches = branches.length > 0;

  const renderTab = (label: TabLabel) => {
    switch (label) {
      case "Overview":
        return (
          <OverviewTab
            institution={institution}
            overview={overview}
            branches={branches}
            selectedBranchId={selectedBranchId}
          />
        );
      case "Academic Sessions":
        return <AcademicSessionsTab branchId={selectedBranchId} />;
      case "Employee":
        return <EmployeeTab branchId={selectedBranchId} />;
      case "Classes":
        return (
          <ClassesTab
            institutionId={institution.id}
            branchId={selectedBranchId}
            branchType={branchType}
          />
        );
      case "Students":
        return (
          <StudentsTab
            institutionId={institution.id}
            branchId={selectedBranchId}
            branchName={selectedBranchName}
          />
        );
      case "Bank Details":
        return (
          <BankDetailTable
            institutionId={institution.id}
            branchId={selectedBranchId}
          />
        );

      case "Fee Structures":
        return (
          <FeeStructureTable
            branchId={selectedBranchId}
            branchType={branchType}
            institutionName={institution?.name}
            institutionId={institution.id}
          />
        );

      case "Charge Settings":
        return <Placeholder title="Charge Settings" />;
      case "Activity":
        return <Placeholder title="Activity" />;
      default:
        return null;
    }
  };

  return (
    <>
      {/* Tabs */}
     {hasBranches &&( <Box
        sx={{
          width: "100%",
          borderBottom: "0.5px solid rgba(226,232,240,1)",
          px: { xs: 0, sm: 2, md: 4 },
          overflowX: "auto",
          "&::-webkit-scrollbar": { display: "none" },
          scrollbarWidth: "none",
        }}
      >
       
         <Tabs
           value={value}
           onChange={(_e: React.SyntheticEvent, v: number) => setValue(v)}
           variant="scrollable"
           scrollButtons="auto"
           allowScrollButtonsMobile
          sx={{
            minHeight: "40px",
            "& .MuiTabs-indicator": {
              backgroundColor: "#1A4277",
              height: "2px",
            },
            "& .MuiTab-root": {
              minHeight: "40px",
              minWidth: "auto",
              padding: "0 12px",
              color: "rgba(100,116,139,1)",
              fontSize: { xs: "12px", md: "13px" },
              fontWeight: 600,
              textTransform: "none",
            },
            "& .MuiTab-root.Mui-selected": { color: "#1A4277" },
            "& .MuiTab-root.Mui-disabled": {
              color: "#CBD5E1",
              cursor: "not-allowed",
            },
          }}
        >
          {list.map((item, index) => {
            const disabled =
              !hasBranches && BRANCH_REQUIRED_TABS.includes(item);
            return (
              <Tab
                key={item}
                label={item}
                value={index}
                disabled={disabled}
                disableRipple
                disableFocusRipple
              />
            );
          })}
        </Tabs>
      </Box>
      )}

      <Box sx={{ p: { xs: 2, sm: 3 } }}>{renderTab(list[value])}</Box>
    </>
  );
}

function Placeholder({ title }: { title: string }) {
  return <Typography>{title} Content</Typography>;
}

export default LinkList;
