import {Link, useNavigate} from 'react-router-dom'
import {Route} from "../utils/Objects"
import { useEffect, useState } from 'react';
import RouteCard from '../components/RouteCard';
import exportExcel from '../utils/Export.js';
import {addRouteAndSelect, deleteRoute, getRoutes, persistCurrentRoute, persistRouteOrder, selectRoute} from '../utils/RouteStorage.js';

export default function Dashboard() {
  const [routes, setRoute] = useState([]);
  const [routesReady, setRoutesReady] = useState(false);
  const [editing, setEditing] = useState(false);

  const navigate = useNavigate();

  useEffect(() => {
    async function loadRoutes() {
      try {
        setRoute(await getRoutes());
      } catch (error) {
        alert("Error loading saved routes: " + error.message);
      } finally {
        setRoutesReady(true);
      }
    }
    loadRoutes();
  }, []);

  async function startRoute(newRoute) {
    try {
      const order = routes.reduce((maximum, route) => Math.max(maximum, route.order ?? route.createdAt), -1) + 1;
      const orderedRoute = {...newRoute, order};
      await addRouteAndSelect(orderedRoute);
      setRoute(previous => [...previous, orderedRoute]);
    } catch (error) {
      alert("Error creating route: " + error.message);
      return;
    }
    navigate("/app");
  }

  async function moveRoute(index, direction) {
    const targetIndex = index + (direction === "up" ? -1 : 1);
    if (targetIndex < 0 || targetIndex >= routes.length) return;

    const reorderedRoutes = [...routes];
    [reorderedRoutes[index], reorderedRoutes[targetIndex]] = [reorderedRoutes[targetIndex], reorderedRoutes[index]];
    const orderedRoutes = reorderedRoutes.map((route, order) => ({...route, order}));

    try {
      await persistRouteOrder(orderedRoutes);
      setRoute(orderedRoutes);
    } catch (error) {
      alert("Error moving route: " + error.message);
    }
  }

  return (
    <>
      <header>
        <Link to="/" className="d-flex align-items-center">
          <ion-icon name="arrow-back" style={{fontSize: "2rem", marginRight: 5}}></ion-icon>
          <span>Go back</span>
        </Link>
      </header>
      <div className="d-flex align-items-center flex-column mt-3">
        <h2>My routes</h2>
        <p>See your routes listed here.</p>
        <div className="d-flex align-items-center mt-3">
          <button type="button" className={editing ? "button" : "button-secondary"} aria-label={editing ? "Finish editing routes" : "Edit routes"} onClick={() => setEditing(previous => !previous)}>
            <ion-icon name={editing ? "checkmark" : "pencil"}></ion-icon>
          </button>
          <button className={"button"} disabled={!routesReady} onClick={() => startRoute(new Route())}>
            Start planning
          </button>
        </div>
        <div className="mt-4">
          {
            !routesReady
            ?
            <p>Loading routes...</p>
            : routes.length != 0
            ?
            routes.map((route, index) => (
              <RouteCard key={route.createdAt} route={route} 
                editMode={editing}
                index={index}
                routeCount={routes.length}
                onMoveUp={() => moveRoute(index, "up")}
                onMoveDown={() => moveRoute(index, "down")}
                onOpen={async () => {
                  try {
                    await selectRoute(route);
                    navigate("/app");
                  } catch (error) {
                    alert("Error opening route: " + error.message);
                  }
                }}
                onDelete={async createdAt => {
                  try {
                    await deleteRoute(createdAt);
                    setRoute(previous => previous.filter(r => r.createdAt !== createdAt));
                  } catch (error) {
                    alert("Error deleting route: " + error.message);
                  }
                }}
                onRename={async (createdAt, name) => {
                  try {
                    const updatedRoute = {...route, name};
                    await persistCurrentRoute(updatedRoute);
                    setRoute(previous => previous.map(r => r.createdAt === createdAt ? updatedRoute : r));
                  } catch (error) {
                    alert("Error renaming route: " + error.message);
                  }
                }}
                onExport={stops => exportExcel(stops, route.name)}
              />
            ))
            :
            <p>You don't have any routes yet.</p>
          }
        </div>
      </div>
    </>
  )
}
