export interface MasterItem {
  id: number;
  name: string;
  code: string;
  days?: number
  duration?: number;
}


export type Board = MasterItem;
export type InstitutionType = MasterItem;
export type Role = MasterItem;
export type Designation = MasterItem;
export type Bank = MasterItem;
export type BranchType = MasterItem;
export type State = MasterItem;
export type City = MasterItem;
export type BankAccountType = MasterItem;
export type FeeCategory = MasterItem;
export type GracePeriod = MasterItem;
export type PaymentPlan = MasterItem;