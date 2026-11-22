const fields = [
    { key: "id", label: "ID" },
    { key: "name", label: "Name" },
    { key: "email", label: "Email" },
    { key: "phone", label: "Phone" },
    { key: "price", label: "Parcel Price" },
    { key: "deliveryPrice", label: "Delivery price" },
    { key: "postalCode", label: "Postal code" },
    { key: "city", label: "City" },
    { key: "address", label: "Address" },
    { key: "addressOther", label: "Address other" },
    { key: "note", label: "Note" },
    { key: "parcel", label: "Parcel" }
];

const synonyms = {
    id: ["id"],
    name: ["name", "neve", "név"],
    email: ["email"],
    phone: ["phone", "telefonszám"],
    price: ["parcel price", "termékek teljes összeg"],
    deliveryPrice: ["delivery price", "szállítási költség"],
    postalCode: ["postal code", "szállítási irányítószám"],
    city: ["city", "szállítási település"],
    address: ["address", "szállítási cím"],
    addressOther: ["address other", "szállítási cím egyéb"],
    note: ["note", "megjegyzés"],
    parcel: ["parcel", "tételek"]
};

export {fields, synonyms}