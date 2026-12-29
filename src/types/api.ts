
export interface ApiResponse<T> {
    success?: boolean;
    statusCode?: number;
    message: string;
    data: T;
}

export interface PaginationMeta {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    totalInstitutionsOverview?: Partial<
        Record<"ACTIVE" | "PENDING" | "INACTIVE", number>
    >;
}

export interface Paginated<T> {
    items: T[];
    meta: PaginationMeta;
}