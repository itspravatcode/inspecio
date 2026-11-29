import dayjs from "dayjs";
import relativeTime from "dayjs/plugin/relativeTime";

dayjs.extend(relativeTime);

const money = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });

export const formatMoney = (value: number) => money.format(value);

export const formatDate = (iso: string | null | undefined) => (iso ? dayjs(iso).format("D MMM YYYY") : "—");

export const formatDateTime = (iso: string | null | undefined) =>
  iso ? dayjs(iso).format("D MMM YYYY, h:mm A") : "—";

export const fromNow = (iso: string | null | undefined) => (iso ? dayjs(iso).fromNow() : "—");

export const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]!.toUpperCase())
    .join("");
