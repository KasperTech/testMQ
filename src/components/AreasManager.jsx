import React, { useState } from "react";
import {
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Typography,
  Button,
  Stack,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  List,
  ListItem,
  ListItemText,
  IconButton,
  Box,
} from "@mui/material";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import DeleteIcon from "@mui/icons-material/Delete";
import { useProjects } from "../contexts/ProjectsContext";
import DevicesManager from "./DevicesManager";
import { Add } from "@mui/icons-material";

export default function AreasManager({
  project,
  mqttClientRef,
  publishForDevice,
  subscribeFn,
  unsubscribeFn,
}) {
  const { addArea, deleteArea } = useProjects();
  const [openArea, setOpenArea] = useState(false);
  const [newArea, setNewArea] = useState("");
  const [deviceFormOpen, setDeviceFormOpen] = useState(false);

  const handleAddArea = () => {
    if (!newArea.trim()) return;
    addArea(project.id, newArea.trim());
    setNewArea("");
    setOpenArea(false);
  };

  const [expandedAreaId, setExpandedAreaId] = useState(false);

  const handleAccordionChange = (areaId) => (event, isExpanded) => {
    setExpandedAreaId(isExpanded ? areaId : false);
  };

  return (
    <Stack spacing={2}>
      <Stack direction="row" justifyContent="space-between" alignItems="center">
        <Typography variant="h6">Areas</Typography>
        <Button variant="contained" onClick={() => setOpenArea(true)}>
          + Add Area
        </Button>
      </Stack>

      {project.areas?.length === 0 && (
        <Typography color="text.secondary">No areas yet.</Typography>
      )}

      {project.areas?.map((area) => (
        <Accordion
          key={area.id}
          expanded={expandedAreaId === area.id}
          onChange={handleAccordionChange(area.id)}
        >
          <AccordionSummary expandIcon={<ExpandMoreIcon />}>
            <Typography variant="h6">{area.name}</Typography>
            <Box sx={{ flex: 1 }} />
            {expandedAreaId === area.id && (
              <Button
                sx={{ mr: 1 }}
                variant="outlined"
                size="small"
                startIcon={<Add />}
                onClick={(e) => {
                  e.stopPropagation();
                  setDeviceFormOpen((e) => !e);
                }}
              >
                Add Device
              </Button>
            )}
            <IconButton
              onClick={(e) => {
                e.stopPropagation();
                if (confirm("Delete area?")) deleteArea(project.id, area.id);
              }}
            >
              <DeleteIcon />
            </IconButton>
          </AccordionSummary>
          <AccordionDetails>
            <DevicesManager
              deviceFormOpen={deviceFormOpen}
              project={project}
              area={area}
              mqttClientRef={mqttClientRef}
              publishForDevice={publishForDevice}
              subscribeFn={subscribeFn}
              unsubscribeFn={unsubscribeFn}
            />
          </AccordionDetails>
        </Accordion>
      ))}

      <Dialog open={openArea} onClose={() => setOpenArea(false)}>
        <DialogTitle>Add Area</DialogTitle>
        <DialogContent>
          <TextField
            fullWidth
            label="Area name"
            value={newArea}
            onChange={(e) => setNewArea(e.target.value)}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenArea(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleAddArea}>
            Add
          </Button>
        </DialogActions>
      </Dialog>
    </Stack>
  );
}
