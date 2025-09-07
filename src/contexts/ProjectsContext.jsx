import React, { createContext, useContext, useEffect, useState } from "react";
import { loadAll, saveAll } from "../services/storage";

const ProjectsContext = createContext();
export function useProjects() {
  return useContext(ProjectsContext);
}

function uid(prefix = "id") {
  return `${prefix}_${Date.now().toString(36)}_${Math.random()
    .toString(36)
    .slice(2, 8)}`;
}

export default function ProjectsProvider({ children }) {
  const [projects, setProjects] = useState([]);
  useEffect(() => {
    setProjects(loadAll());
  }, []);

  useEffect(() => {
    saveAll(projects);
  }, [projects]);

  // Projects
  const createProject = (data, fromJson = false) => {
    let newP;
    if (fromJson) {
      // Use all fields from imported JSON, but ensure unique IDs for project, areas, devices, controls, interfaces if needed
      const fixIds = (obj, prefix, fallback) => {
        if (!obj.id) obj.id = uid(prefix);
        return obj;
      };
      // Deep clone and fix missing IDs recursively
      newP = { ...data };
      newP.id = newP.id || uid("proj");
      newP.areas = (newP.areas || []).map((a) => {
        const area = fixIds({ ...a }, "area");
        area.devices = (area.devices || []).map((d) => {
          const dev = fixIds({ ...d }, "dev");
          dev.controls = (dev.controls || []).map((c) =>
            fixIds({ ...c }, "ctrl")
          );
          dev.interfaces = (dev.interfaces || []).map((i) =>
            fixIds({ ...i }, "inf")
          );
          return dev;
        });
        return area;
      });
      // Ensure broker field exists
      newP.broker = newP.broker || {
        name: data.brokerName || "",
        protocol: data.protocol || "ws://",
        host: data.host || "",
        port: data.port || "",
        username: data.username || "",
        password: data.password || "",
        validateCert:
          data.validateCert !== undefined ? data.validateCert : true,
      };
    } else {
      newP = {
        id: uid("proj"),
        name: data.name || "Untitled Project",
        broker: {
          name: data.brokerName || "",
          protocol: data.protocol || "ws://",
          host: data.host || "",
          port: data.port || "",
          username: data.username || "",
          password: data.password || "",
          validateCert:
            data.validateCert !== undefined ? data.validateCert : true,
        },
        areas: [],
      };
    }
    setProjects((p) => [...p, newP]);
    return newP;
  };

  const updateProject = (id, patch) => {
    setProjects((prev) =>
      prev.map((p) => (p.id === id ? { ...p, ...patch } : p))
    );
  };

  const deleteProject = (id) => {
    setProjects((prev) => prev.filter((p) => p.id !== id));
  };

  // Areas
  const addArea = (projectId, name) => {
    setProjects((prev) =>
      prev.map((p) =>
        p.id === projectId
          ? {
              ...p,
              areas: [
                ...(p.areas || []),
                { id: uid("area"), name, devices: [] },
              ],
            }
          : p
      )
    );
  };

  const updateArea = (projectId, areaId, patch) => {
    setProjects((prev) =>
      prev.map((p) =>
        p.id === projectId
          ? {
              ...p,
              areas: p.areas.map((a) =>
                a.id === areaId ? { ...a, ...patch } : a
              ),
            }
          : p
      )
    );
  };

  const deleteArea = (projectId, areaId) => {
    setProjects((prev) =>
      prev.map((p) =>
        p.id === projectId
          ? { ...p, areas: p.areas.filter((a) => a.id !== areaId) }
          : p
      )
    );
  };

  // Devices
  const addDevice = (projectId, areaId, device) => {
    const d = {
      id: uid("dev"),
      name: device.name,
      deviceId: device.deviceId,
      token: device.token,
      controls: [],
      interfaces: [],
    };
    setProjects((prev) =>
      prev.map((p) =>
        p.id === projectId
          ? {
              ...p,
              areas: p.areas.map((a) =>
                a.id === areaId
                  ? { ...a, devices: [...(a.devices || []), d] }
                  : a
              ),
            }
          : p
      )
    );
  };

  const updateDevice = (projectId, areaId, deviceId, patch) => {
    setProjects((prev) =>
      prev.map((p) =>
        p.id === projectId
          ? {
              ...p,
              areas: p.areas.map((a) =>
                a.id === areaId
                  ? {
                      ...a,
                      devices: a.devices.map((d) =>
                        d.id === deviceId ? { ...d, ...patch } : d
                      ),
                    }
                  : a
              ),
            }
          : p
      )
    );
  };

  const deleteDevice = (projectId, areaId, deviceId) => {
    setProjects((prev) =>
      prev.map((p) =>
        p.id === projectId
          ? {
              ...p,
              areas: p.areas.map((a) =>
                a.id === areaId
                  ? {
                      ...a,
                      devices: a.devices.filter((d) => d.id !== deviceId),
                    }
                  : a
              ),
            }
          : p
      )
    );
  };

  // Controls
  const addControl = (projectId, areaId, deviceId, control) => {
    // control: { id?, type, topic, retained, config }
    const c = { id: uid("ctrl"), ...control };
    setProjects((prev) =>
      prev.map((p) =>
        p.id === projectId
          ? {
              ...p,
              areas: p.areas.map((a) =>
                a.id === areaId
                  ? {
                      ...a,
                      devices: a.devices.map((d) =>
                        d.id === deviceId
                          ? { ...d, controls: [...(d.controls || []), c] }
                          : d
                      ),
                    }
                  : a
              ),
            }
          : p
      )
    );
  };

  const updateControl = (projectId, areaId, deviceId, controlId, patch) => {
    setProjects((prev) =>
      prev.map((p) =>
        p.id === projectId
          ? {
              ...p,
              areas: p.areas.map((a) =>
                a.id === areaId
                  ? {
                      ...a,
                      devices: a.devices.map((d) =>
                        d.id === deviceId
                          ? {
                              ...d,
                              controls: d.controls.map((c) =>
                                c.id === controlId ? { ...c, ...patch } : c
                              ),
                            }
                          : d
                      ),
                    }
                  : a
              ),
            }
          : p
      )
    );
  };

  const deleteControl = (projectId, areaId, deviceId, controlId) => {
    setProjects((prev) =>
      prev.map((p) =>
        p.id === projectId
          ? {
              ...p,
              areas: p.areas.map((a) =>
                a.id === areaId
                  ? {
                      ...a,
                      devices: a.devices.map((d) =>
                        d.id === deviceId
                          ? {
                              ...d,
                              controls: d.controls.filter(
                                (c) => c.id !== controlId
                              ),
                            }
                          : d
                      ),
                    }
                  : a
              ),
            }
          : p
      )
    );
  };

  // Interfaces
  const addInterface = (projectId, areaId, deviceId, inf) => {
    const i = { id: uid("inf"), ...inf };
    setProjects((prev) =>
      prev.map((p) =>
        p.id === projectId
          ? {
              ...p,
              areas: p.areas.map((a) =>
                a.id === areaId
                  ? {
                      ...a,
                      devices: a.devices.map((d) =>
                        d.id === deviceId
                          ? { ...d, interfaces: [...(d.interfaces || []), i] }
                          : d
                      ),
                    }
                  : a
              ),
            }
          : p
      )
    );
  };

  const updateInterface = (projectId, areaId, deviceId, interfaceId, patch) => {
    setProjects((prev) =>
      prev.map((p) =>
        p.id === projectId
          ? {
              ...p,
              areas: p.areas.map((a) =>
                a.id === areaId
                  ? {
                      ...a,
                      devices: a.devices.map((d) =>
                        d.id === deviceId
                          ? {
                              ...d,
                              interfaces: d.interfaces.map((it) =>
                                it.id === interfaceId ? { ...it, ...patch } : it
                              ),
                            }
                          : d
                      ),
                    }
                  : a
              ),
            }
          : p
      )
    );
  };

  const deleteInterface = (projectId, areaId, deviceId, interfaceId) => {
    setProjects((prev) =>
      prev.map((p) =>
        p.id === projectId
          ? {
              ...p,
              areas: p.areas.map((a) =>
                a.id === areaId
                  ? {
                      ...a,
                      devices: a.devices.map((d) =>
                        d.id === deviceId
                          ? {
                              ...d,
                              interfaces: d.interfaces.filter(
                                (it) => it.id !== interfaceId
                              ),
                            }
                          : d
                      ),
                    }
                  : a
              ),
            }
          : p
      )
    );
  };

  return (
    <ProjectsContext.Provider
      value={{
        projects,
        createProject,
        updateProject,
        deleteProject,
        addArea,
        updateArea,
        deleteArea,
        addDevice,
        updateDevice,
        deleteDevice,
        addControl,
        updateControl,
        deleteControl,
        addInterface,
        updateInterface,
        deleteInterface,
      }}
    >
      {children}
    </ProjectsContext.Provider>
  );
}
