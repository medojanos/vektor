import { synonyms } from "./Const";

export default function autoMatchHeaders(headers = [], fields = []) {
    const result = {};

    fields.forEach(field => {
        const targets = [field.label, field.key, ...(synonyms[field.key] || [])]
            .map(s => s.toLowerCase());

        const match = headers.find(col => targets.some(t => String(col.header).toLowerCase().trim() === t))
            || headers.find(col => targets.some(t => String(col.header).toLowerCase().includes(t)));

        if (match) {
            result[field.key] = match.number;
        }
    });

    return result;
}
