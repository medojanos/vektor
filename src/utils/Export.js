import * as XLSX from "xlsx";
import { fields } from "./Const";

const numericFields = new Set(["price", "deliveryPrice"]);

function exportValue(key, value) {
    if (value === null || value === undefined) return "";
    if (numericFields.has(key) && typeof value === "string") {
        const trimmedValue = value.trim();
        if (trimmedValue !== "" && Number.isFinite(Number(trimmedValue))) {
            return Number(trimmedValue);
        }
    }
    return value;
}

export default function exportExcel(stops, name) {
    const data = stops.map((stop) =>
        Object.fromEntries(
            fields.map(({ key, label }) => [
                label,
                exportValue(key, stop[key] ?? stop.location?.[key])
            ])
        )
    );

    const worksheet = XLSX.utils.json_to_sheet(data);
    const workbook = XLSX.utils.book_new();

    XLSX.utils.book_append_sheet(workbook, worksheet, "Stops");

    XLSX.writeFile(workbook, `${name || "route"}.xlsx`);
}