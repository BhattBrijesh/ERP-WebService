import {
    keepPreviousData,
    useMutation,
    useQuery,
    useQueryClient,
} from "@tanstack/react-query";
import {
    createInstitution,
    getInstitutionById,
    getInstitutionOverview,
    getInstitutions,
    updateInstitution,
    updateInstitutionStatus,
} from "@/api/institutionApi";
import { queryKeys } from "@/api/queryKeys";
import type {
    Institution,
    InstitutionBranch,
    InstitutionDto,
    InstitutionListParams,
    UpdateInstitutionPayload,
} from "@/types/institution";

// ---------- inline mappers (only consumer) ----------
const mainBranch = (dto: InstitutionDto): InstitutionBranch | undefined =>
    dto.branches?.find((b) => b.isMainBranch) ?? dto.branches?.[0];

const formatUpdatedOn = (iso?: string | null): string => {
    if (!iso) return "";
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return "";
    const day = String(d.getDate()).padStart(2, "0");
    const month = d.toLocaleString("en-IN", { month: "short" });
    const year = d.getFullYear();
    const h24 = d.getHours();
    const ampm = h24 >= 12 ? "PM" : "AM";
    const h12 = h24 % 12 || 12;
    const minutes = String(d.getMinutes()).padStart(2, "0");
    return `${day} ${month} ${year}, ${h12}:${minutes}${ampm}`;
};

const normalizeStatus = (s?: string | null): string => {
    const u = (s ?? "")?.toUpperCase();
    if (u === "ACTIVE") return "Active";
    if (u === "INACTIVE") return "Inactive";
    if (u === "PENDING") return "Pending";
    return s ?? "";
};

const toInstitutionRow = (dto: InstitutionDto): Institution => {
    const branch = mainBranch(dto);
    return {
        id: dto.id,
        name: dto.name ?? "",
        logo: dto.logoUrl ?? null,
        code: dto.code ?? "",
        type: branch?.type ?? "",
        board: branch?.board ?? "",
        website: dto.website ?? "",
        students: null,
        updatedOn: formatUpdatedOn(dto.updatedAt),
        status: normalizeStatus(dto.status),
    };
};

// ---------- hooks ----------
export const useInstitutionList = (params: InstitutionListParams) =>
    useQuery({
        queryKey: queryKeys.institutions.list(params),
        queryFn: () => getInstitutions(params),
        placeholderData: keepPreviousData,
        select: (data) => ({
            rows: data.items.map(toInstitutionRow),
            meta: data.meta,
        }),
    });

export const useInstitutionOverview = (id?: string) =>
    useQuery({
        queryKey: queryKeys.institutions.overview(id ?? ""),
        queryFn: () => getInstitutionOverview(id as string),
        enabled: Boolean(id),
    });

export const useCreateInstitution = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: createInstitution,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: queryKeys.institutions.all });
        },
    });
};

export const useInstitution = (id?: string) =>
    useQuery({
        queryKey: queryKeys.institutions.detail(id ?? ""),
        queryFn: () => getInstitutionById(id as string),
        enabled: Boolean(id),
    });

export const useUpdateInstitution = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: ({ id, payload }: { id: string; payload: UpdateInstitutionPayload }) =>
            updateInstitution(id, payload),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: queryKeys.institutions.all });
        },
    });
};

export const useUpdateInstitutionStatus = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: ({ id, status }: { id: string; status: string }) =>
            updateInstitutionStatus(id, status),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: queryKeys.institutions.all });
        },
    });
};