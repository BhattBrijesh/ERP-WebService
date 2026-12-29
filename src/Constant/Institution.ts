import BankIcon from "@/assets/Institution/statIcon/BankIcon.svg";
import ActiveIcon from "@/assets/Institution/statIcon/ActiveIcon.svg";
import PendingIcon from "@/assets/Institution/statIcon/PendingIcon.svg";
import InActiveIcon from "@/assets/Institution/statIcon/InActiveIcon.svg";
import type { CreateInstitutionForm } from "@/types/institution";

import EditIcon from "@/assets/editIcon.svg";
import ViewIcon from "@/assets/eyeIcon.svg";

export const ADMIN_ROLE_LABEL = "Administrator";
export const ADMIN_ROLE_VALUE = "admin";

export const ADMIN_ROLE_OPTIONS = [
  { label: ADMIN_ROLE_LABEL, value: ADMIN_ROLE_VALUE },
];

export const INSTITUTION_STAT_ICON = {
  total: BankIcon,
  active: ActiveIcon,
  pending: PendingIcon,
  inactive: InActiveIcon,
};

export const INSTITUTION_ACTION_ICON = {
  edit: EditIcon,
  view: ViewIcon,
};

export const EMPTY_INSTITUTION_FORM: CreateInstitutionForm = {
  logo: null,
  name: "",
  code: "",
  board: "",
  type: "",
  contactNumber: "",
  website: "",
  email: "",
  contactName: "",
  workEmail: "",
  phone: "",
  role: "",
  isActive: true,
};
export const STATUS_OPTIONS = [
  { label: "Active", value: "ACTIVE" },
  { label: "Inactive", value: "INACTIVE" },
  { label: "Pending", value: "PENDING" },
];
export const COUNTRY_CODE = "+91";