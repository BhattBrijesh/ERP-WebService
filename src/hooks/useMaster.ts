import { useQuery } from "@tanstack/react-query";
import {
  getBoards,
  getBranchTypes,
  getCities,
  getStates,
  getInstitutionTypes,
  getRoles,
  getDesignations,
  getBanks,
} from "@/api/masterApi";

export const masterKeys = {
  all: ["master"] as const,
  boards: () => [...masterKeys.all, "boards"] as const,
  branchTypes: () => [...masterKeys.all, "branchTypes"] as const,
  states: (countryCode: string) =>
    [...masterKeys.all, "states", countryCode] as const,
  cities: (stateCode: string) =>
    [...masterKeys.all, "cities", stateCode] as const,
  institutionTypes: () => [...masterKeys.all, "institutionTypes"] as const,
  roles: () => [...masterKeys.all, "roles"] as const,
  designations: () => [...masterKeys.all, "designations"] as const,
  banks: () => [...masterKeys.all, "banks"] as const,
};

export const useBoards = () =>
  useQuery({
    queryKey: masterKeys.boards(),
    queryFn: getBoards,
    staleTime: 30 * 60 * 1000,
  });

export const useBranchTypes = () =>
  useQuery({
    queryKey: masterKeys.branchTypes(),
    queryFn: getBranchTypes,
    staleTime: 30 * 60 * 1000,
  });

export const useStates = (countryCode: string = "IN") =>
  useQuery({
    queryKey: masterKeys.states(countryCode),
    queryFn: () => getStates(countryCode),
    staleTime: 30 * 60 * 1000,
  });

export const useCities = (stateCode: string | null) =>
  useQuery({
    queryKey: masterKeys.cities(stateCode ?? ""),
    queryFn: () => getCities(stateCode!),
    enabled: !!stateCode,
    staleTime: 30 * 60 * 1000,
  });

export const useInstitutionTypes = () =>
  useQuery({
    queryKey: masterKeys.institutionTypes(),
    queryFn: getInstitutionTypes,
    staleTime: 30 * 60 * 1000,
  });

export const useRoles = () =>
  useQuery({
    queryKey: masterKeys.roles(),
    queryFn: getRoles,
    staleTime: 30 * 60 * 1000,
  });

export const useDesignations = () =>
  useQuery({
    queryKey: masterKeys.designations(),
    queryFn: getDesignations,
    staleTime: 30 * 60 * 1000,
  });

export const useBanks = () =>
  useQuery({
    queryKey: masterKeys.banks(),
    queryFn: getBanks,
    staleTime: 30 * 60 * 1000,
  });