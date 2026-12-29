export const toTitleCase = (s: string) =>
    s ? s.charAt(0).toUpperCase() + s.slice(1).toLowerCase() : s;

export const toTenDigits = (value?: string | null) =>
    value ? value.replace(/\D/g, "").slice(-10) : "";
export const formatDateTime = (iso?: string | null) => {
    if (!iso) return "-";
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return "-";

    const parts = new Intl.DateTimeFormat("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
    }).formatToParts(d);

    const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "";

    return `${get("day")} ${get("month")} ${get("year")}, ${get("hour")}:${get("minute")}${get("dayPeriod").toUpperCase()}`;
};
export const toDateInput = (value?: string | null) => (value ? value.slice(0, 10) : "");