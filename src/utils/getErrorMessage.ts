import axios from "axios";
import type { AxiosError } from "axios";

export function getErrorMessage(err: unknown): string {
    if (axios.isAxiosError(err)) {
        const e = err as AxiosError<{ message?: string }>;
        return e.response?.data?.message || e.message || "Something went wrong";
    }
    return "Something went wrong";
}