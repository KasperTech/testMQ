import React from "react";
import { Paper, Typography, Stack, Button } from "@mui/material";
import { useNavigate } from "react-router-dom";
import { useProjects } from "../contexts/ProjectsContext";

export default function Dashboard() {
  const { projects } = useProjects();
  const navigate = useNavigate();

  return (
    <Stack spacing={2}>
      <Typography variant="h4">Welcome to MQTT Studio</Typography>
      <Typography color="text.secondary">
        Create a project and connect to a broker to start building controls and
        interfaces.
      </Typography>

      <Paper sx={{ p: 2 }}>
        <Typography variant="h6">Projects</Typography>
        {projects.length === 0 ? (
          <Typography color="text.secondary" sx={{ mt: 1 }}>
            No projects yet — create one using the left panel.
          </Typography>
        ) : (
          projects.map((p) => (
            <Stack
              direction="row"
              key={p.id}
              justifyContent="space-between"
              alignItems="center"
              sx={{ my: 1 }}
            >
              <div>
                <Typography>{p.name}</Typography>
                <Typography variant="caption" color="text.secondary">
                  {p.broker?.host
                    ? `${p.broker.protocol}${p.broker.host}`
                    : "No broker"}
                </Typography>
              </div>
              <Button onClick={() => navigate(`/project/${p.id}`)}>Open</Button>
            </Stack>
          ))
        )}
      </Paper>
    </Stack>
  );
}
