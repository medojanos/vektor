import { useState } from "react"
import StartEnd from "../utils/StartEnd"

export default function RouteCard({route, onOpen, onDelete, onExport, onRename}) {
    const [editing, setEditing] = useState(false);
    const [name, setName] = useState(route.name || "");

    function handleSubmit(e) {
        if (e) e.preventDefault();
        const trimmedName = name.trim();
        if (!trimmedName) return;
        onRename(route.createdAt, trimmedName);
        setEditing(false);
    }

    const fallbackName = StartEnd(route).start + ' - ' + StartEnd(route).end;

    return (
        <div className="route-card mb-3">
            <form onSubmit={handleSubmit}>
                <div className="d-flex align-items-center justify-content-between">
                    {
                        editing ?
                        <div className="position-relative d-inline-block">
                            <input
                                className="pe-5"
                                required
                                value={name}
                                placeholder="Route name"
                                onChange={e => setName(e.target.value)}
                            />
                            <button 
                                type="button" 
                                className="button-transparent position-absolute top-50 end-0 translate-middle-y z-1"
                                onClick={() => setName(fallbackName)}>
                                <ion-icon name="flash-outline"></ion-icon>
                            </button>
                        </div>
                        :
                        <h4 className="m-0">{route.name || fallbackName}</h4>
                    }
                    <button type="button" className="button-transparent ms-3" id={`route-menu-${route.createdAt}`} style={{color: "inherit"}} data-bs-toggle="dropdown" aria-haspopup="true" aria-expanded="false">
                        <ion-icon name="ellipsis-horizontal"></ion-icon>
                    </button>
                    <div className="dropdown-menu box" aria-labelledby={`route-menu-${route.createdAt}`}>
                        <a type="button" onClick={() => {
                            setName(route.name || "");
                            setEditing(true);
                        }} className="dropdown-item">Rename</a>
                        <a type="button" onClick={() => onDelete(route.createdAt)} className="dropdown-item">Delete</a>
                    </div>
                </div>
                {
                    editing &&
                    <div className="mt-2">
                        <button type="submit" className="button">
                            <ion-icon name="checkmark"></ion-icon>
                        </button>
                        <button type="button" className="button-secondary ms-2" onClick={() => {
                            setName(route.name || "");
                            setEditing(false);
                        }}>
                            Cancel
                        </button>
                    </div>
                }
            </form>
            <hr></hr>
            <div className="d-flex justify-content-between align-items-center">
                <button onClick={onOpen} className="button">Open</button>
                <button onClick={() => onExport(route.stops)} className="button-secondary">Export</button>
            </div>
        </div>
    )
}