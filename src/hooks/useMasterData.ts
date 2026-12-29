import { useQuery } from "@tanstack/react-query";
import { getBoards, getInstitutionTypes, getRoles, getDesignations, getBanks, getBankAccountTypes, getFeeCategories, getGracePeriods, getPaymentPlans, getStreams } from "@/api/masterApi";
import { queryKeys } from "@/api/queryKeys";
import type { SelectOption } from "@/Components/ui/FormSelect";

const cacheOptions = {
    staleTime: 30 * 60 * 1000,
    gcTime: 60 * 60 * 1000,
};
const normalizeFrequency = (name: string): string => {
    const n = name.toUpperCase().replace(/-/g, "_").replace(/\s+/g, "_");
    if (n === "ANNUAL") return "YEARLY";
    return n;
};

export const useBoards = () =>
    useQuery({
        queryKey: queryKeys.master.boards,
        queryFn: getBoards,
        select: (items): SelectOption[] =>
            items.map((b) => ({ label: b.code, value: b.code })),
        ...cacheOptions,
    });

export const useInstitutionTypes = () =>
    useQuery({
        queryKey: queryKeys.master.institutionTypes,
        queryFn: getInstitutionTypes,
        select: (items): SelectOption[] =>
            items.map((t) => ({ label: t.name, value: t.name.toUpperCase() })),
        ...cacheOptions,
    });
export const useRoles = () =>
    useQuery({
        queryKey: queryKeys.master.roles,
        queryFn: getRoles,
        select: (items): SelectOption[] =>
            items.map((r) => ({ label: r.name, value: r.code })),
        ...cacheOptions,
    });

export const useDesignations = () =>
    useQuery({
        queryKey: queryKeys.master.designation,
        queryFn: getDesignations,
        select: (items): SelectOption[] =>
            items.map((d) => ({ label: d.name, value: d.code })),
        ...cacheOptions,
    });
export const useBanks = () =>
    useQuery({
        queryKey: queryKeys.master.banks,
        queryFn: getBanks,
        select: (items): SelectOption[] =>
            items.map((b) => ({
                label: b.name,
                value: String(b.id),
                meta: { name: b.name },
            })),
        ...cacheOptions,
    });

export const useBankAccountTypes = () =>
    useQuery({
        queryKey: queryKeys.master.bankAccountTypes,
        queryFn: getBankAccountTypes,
        select: (items): SelectOption[] =>
            items.map((t) => ({
                label: t.name,
                value: String(t.id),
                meta: { name: t.name },
            })),
        ...cacheOptions,
    });

export const useFeeCategories = () =>
    useQuery({
        queryKey: queryKeys.master.feeCategories,
        queryFn: getFeeCategories,
        select: (items): SelectOption[] =>
            items.map((f) => ({
                label: f.name,
                value: String(f.id),
                meta: { name: f.name },
            })),
        ...cacheOptions,
    });

export const useGracePeriods = () =>
    useQuery({
        queryKey: queryKeys.master.gracePeriods,
        queryFn: getGracePeriods,
        select: (items): SelectOption[] =>
            items.map((g) => ({
                label: String(g.days),
                value: String(g.days),
                meta: { days: g.days, code: g.code },
            })),
        ...cacheOptions,
    });

export const usePaymentPlans = () =>
    useQuery({
        queryKey: queryKeys.master.paymentPlans,
        queryFn: getPaymentPlans,
        select: (items): SelectOption[] =>
            items.map((p) => ({
                label: p.name,
                value: normalizeFrequency(p.name),
                meta: { duration: p.duration },
            })),
        ...cacheOptions,
    });
export const useStreams = (programName?: string) =>
    useQuery({
        queryKey: ["master", "streams", programName],
        queryFn: () => getStreams(programName!),
        select: (items): SelectOption[] =>
            items.map((s) => ({
                label: s.name,
                value: s.name,
                meta: { code: s.code, id: s.id },
            })),
        ...cacheOptions,
    });