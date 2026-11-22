import * as XLSX from "xlsx";
import { Stop } from "./Objects.js";
import getCoordinates from "./Coordinates.js"

const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

export default function importExcel({file, overrideStops, columnHeader, headersOnly = false, headerRow = 0}) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = async (event) => {
      try {
        const workbook = XLSX.read(event.target.result, {
          type: "array"
        });

        const sheet = workbook.Sheets[workbook.SheetNames[0]];

        const rows = XLSX.utils.sheet_to_json(sheet, {
          header: 1,
          defval: ""
        });
        const headerRowNumber = Math.max(1, Math.trunc(Number(headerRow) || 1));

        if (headersOnly) {
          const headers = (rows[headerRowNumber - 1] || []).map((column, index) => ({
            header: column,
            number: index
          }));

          return resolve(headers);
        }

        const seenOrders = new Set(
          (overrideStops || [])
            .map(stop => stop.id)
            .filter(id => id !== undefined && id !== null && id !== "")
            .map(String)
        );

        const validRows = rows
          .slice(headerRowNumber)
          .filter(row => row.some(cell => cell !== ""))
          .filter(row => {
            const deliveryPriceIndex = columnHeader?.deliveryPrice;
            if (deliveryPriceIndex === undefined || deliveryPriceIndex === null || deliveryPriceIndex === "") return true;
            return Number(row[deliveryPriceIndex]) !== 0;
          })
          .filter(row => {
            const id = row[columnHeader?.id];
            if (id === undefined || id === null || id === "") return true;
            const normalizedId = String(id);
            if (seenOrders.has(normalizedId)) return false;
            seenOrders.add(normalizedId);
            return true;
          })
          .map(row => {
            if (columnHeader?.city === undefined || columnHeader?.city === null || columnHeader?.city === "") return row;
            const city = row[columnHeader.city];
            if (typeof city === "string") {
              row[columnHeader.city] = city.replace("ker.", "kerület");
            }
            return row;
          })

        const stops = [];

        for (const row of validRows) {
          const postalCode = columnHeader?.postalCode !== undefined ? row[columnHeader.postalCode] : "";
          const city = columnHeader?.city !== undefined ? row[columnHeader.city] : "";
          const address = columnHeader?.address !== undefined ? row[columnHeader.address] : "";
          const addressOther = columnHeader?.addressOther !== undefined ? row[columnHeader.addressOther] : "";
          const coordinates = await getCoordinates(`${postalCode || ""} ${city || ""}, ${address || ""}`);
          stops.push(
            new Stop(
              {
                id: columnHeader?.id !== undefined && row[columnHeader.id] !== null && row[columnHeader.id] !== ""
                  ? String(row[columnHeader.id])
                  : undefined,
                name: columnHeader?.name !== undefined ? row[columnHeader.name] : "",
                email: columnHeader?.email !== undefined ? row[columnHeader.email] : "",
                phone: columnHeader?.phone !== undefined ? row[columnHeader.phone] : "",

                price: columnHeader?.price !== undefined ? row[columnHeader.price] : 0,
                deliveryPrice: columnHeader?.deliveryPrice !== undefined ? row[columnHeader.deliveryPrice] : 0,

                postalCode: postalCode,
                city: city,
                address: address,
                addressOther: addressOther,
                fullAddress: `${postalCode || ""} ${city || ""}, ${address || ""} ${addressOther || ""}`,
                
                note: columnHeader?.note !== undefined ? row[columnHeader.note] : "",
                parcel: columnHeader?.parcel !== undefined ? row[columnHeader.parcel] : "",

                coordinates: coordinates,

                active: Boolean(coordinates),
              }
            ));
          await sleep(1100);
        }
        resolve(stops);
      } catch (error) {
        reject(error);
      }
    };

    reader.onerror = () => {
      reject(new Error("Failed to read Excel file"));
    };

    reader.readAsArrayBuffer(file);
  });
}