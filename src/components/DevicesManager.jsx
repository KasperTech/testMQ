import React, { useEffect, useState } from "react";
import {
  Grid,
  Paper,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  IconButton,
  Box,
  Typography,
  Stack,
} from "@mui/material";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import { useProjects } from "../contexts/ProjectsContext";
import ControlsManager from "./ControlsManager";
import InterfacesManager from "./InterfacesManager";

export default function DevicesManager({
  project,
  area,
  mqttClientRef,
  publishForDevice,
  subscribeFn,
  unsubscribeFn,
  deviceFormOpen = false,
}) {
  const { addDevice, deleteDevice, updateDevice } = useProjects();
  const [open, setOpen] = useState(deviceFormOpen);
  const [form, setForm] = useState({ name: "", deviceId: "", token: "" });
  const [editingDevice, setEditingDevice] = useState(null);

  useEffect(() => {
    if (!useEffect.hasRunOnce) {
      useEffect.hasRunOnce = true;
      return;
    }
    setOpen(true);
  }, [deviceFormOpen]);

  const handleAdd = () => {
    if (!form.name || !form.deviceId) {
      alert("Enter name and deviceId");
      return;
    }
    addDevice(project.id, area.id, form);
    setForm({ name: "", deviceId: "", token: "" });
    setOpen(false);
  };

  const startEdit = (d) => {
    setEditingDevice(d);
    setForm({ name: d.name, deviceId: d.deviceId, token: d.token });
    setOpen(true);
  };

  const handleSaveEdit = () => {
    updateDevice(project.id, area.id, editingDevice.id, {
      name: form.name,
      deviceId: form.deviceId,
      token: form.token,
    });
    setEditingDevice(null);
    setForm({ name: "", deviceId: "", token: "" });
    setOpen(false);
  };

  return (
    <Box sx={{ width: "100%", mt: 2 }}>
      <Grid container spacing={3}>
        {area.devices?.map((d) => (
          <Grid item xs={12} sm={6} md={4} key={d.id}>
            <Paper
              elevation={3}
              sx={{
                p: 2,
                borderRadius: 3,
                height: "100%",
                display: "flex",
                flexDirection: "column",
                gap: 2,
                minWidth: 0,
                bgcolor: (theme) =>
                  theme.palette.mode === "dark"
                    ? "background.default"
                    : "#fffdf2",
              }}
            >
              <Stack
                direction="row"
                alignItems="center"
                justifyContent="space-between"
                spacing={1}
              >
                <Typography
                  variant="h6"
                  noWrap
                  sx={{
                    flex: 1,
                    fontWeight: 600,
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                  }}
                >
                  {d.name}
                </Typography>
                <Box>
                  <IconButton onClick={() => startEdit(d)} size="small">
                    <EditIcon fontSize="small" />
                  </IconButton>
                  <IconButton
                    onClick={() => {
                      if (window.confirm("Delete device?"))
                        deleteDevice(project.id, area.id, d.id);
                    }}
                    size="small"
                  >
                    <DeleteIcon fontSize="small" />
                  </IconButton>
                </Box>
              </Stack>
              <Typography
                variant="body2"
                color="text.secondary"
                sx={{
                  wordBreak: "break-all",
                  fontSize: "0.95em",
                  mb: 1,
                }}
              >
                <b>ID:</b> {d.deviceId}
                <br />
                <b>Token:</b> {d.token}
              </Typography>
              <Box sx={{ flex: 1, minHeight: 40 }}>
                <ControlsManager
                  project={project}
                  area={area}
                  device={d}
                  publishForDevice={publishForDevice}
                />
              </Box>
              <Box sx={{ mt: 1 }}>
                <InterfacesManager
                  project={project}
                  area={area}
                  device={d}
                  subscribeFn={subscribeFn}
                  unsubscribeFn={unsubscribeFn}
                  mqttClientRef={mqttClientRef}
                />
              </Box>
            </Paper>
          </Grid>
        ))}
        {/* Add Device Button */}
        {/* <Grid item xs={12}>
          <Button
            fullWidth
            variant="contained"
            onClick={() => setOpen(true)}
            sx={{
              mt: 1,
              py: 2,
              fontWeight: 600,
              fontSize: "1rem",
              borderRadius: 2,
            }}
          >
            + Add Device
          </Button>
        </Grid> */}
      </Grid>

      {/* Device add/edit dialog */}
      <Dialog
        open={open}
        onClose={() => {
          setOpen(false);
          setEditingDevice(null);
        }}
        maxWidth="xs"
        fullWidth
      >
        <DialogTitle>
          {editingDevice ? "Edit Device" : "Add Device"}
        </DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 1 }}>
            <TextField
              label="Device Name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              fullWidth
            />
            <TextField
              label="Device ID (used as topic prefix)"
              value={form.deviceId}
              onChange={(e) => setForm({ ...form, deviceId: e.target.value })}
              fullWidth
            />
            <TextField
              label="Token"
              value={form.token}
              onChange={(e) => setForm({ ...form, token: e.target.value })}
              fullWidth
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button
            onClick={() => {
              setOpen(false);
              setEditingDevice(null);
            }}
          >
            Cancel
          </Button>
          <Button
            variant="contained"
            onClick={editingDevice ? handleSaveEdit : handleAdd}
          >
            {editingDevice ? "Save" : "Add"}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
