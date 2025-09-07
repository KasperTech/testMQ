import React, { useState } from "react";
import {
  Stack,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  MenuItem,
  Switch,
  FormControlLabel,
  IconButton,
  Paper,
  Typography,
  Box,
  InputAdornment,
  Slider,
} from "@mui/material";
import { useProjects } from "../contexts/ProjectsContext";
import DeleteIcon from "@mui/icons-material/Delete";
import SendIcon from "@mui/icons-material/Send";
import EditIcon from "@mui/icons-material/Edit";

const CONTROL_TYPES = ["push", "toggle", "input", "slider"];

export default function ControlsManager({
  project,
  area,
  device,
  publishForDevice,
}) {
  const { addControl, deleteControl, updateControl } = useProjects();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    name: "",
    type: "push",
    topic: "control",
    retained: false,
    trueValue: "1",
    falseValue: "0",
    pushValue: "1",
    inputExample: "",
    sliderSteps: 2,
    sliderValues: "0,1",
  });
  const [inputValues, setInputValues] = useState({});
  const [editIdx, setEditIdx] = useState(null);

  // Helper to send MQTT message in required format
  const sendMqtt = (topic, value, retained = false) => {
    try {
      publishForDevice(device, topic, value, retained);
    } catch (err) {
      console.error(`[MQTT] Failed to send to topic: ${topic}`, err);
    }
  };

  const add = () => {
    if (!form.name.trim()) {
      alert("Please enter a control name.");
      return;
    }
    let payload = {
      name: form.name,
      type: form.type,
      topic: form.topic,
      retained: !!form.retained,
      config: {
        trueValue: form.trueValue,
        falseValue: form.falseValue,
        pushValue: form.pushValue,
        inputExample: form.inputExample,
      },
    };
    if (form.type === "slider") {
      const values = form.sliderValues
        .split(",")
        .map((v) => v.trim())
        .filter(Boolean);
      payload.config.sliderSteps = Number(form.sliderSteps);
      payload.config.sliderValues = values;
    }
    addControl(project.id, area.id, device.id, payload);
    setOpen(false);
    setForm({
      name: "",
      type: "push",
      topic: "control",
      retained: false,
      trueValue: "1",
      falseValue: "0",
      pushValue: "1",
      inputExample: "",
      sliderSteps: 2,
      sliderValues: "0,1",
    });
  };

  const handleTrigger = (control, val) => {
    sendMqtt(control.topic, val, control.retained);
  };

  // For editing, prefill form and open dialog
  const handleEdit = (control, idx) => {
    setForm({
      name: control.name || "",
      type: control.type,
      topic: control.topic,
      retained: !!control.retained,
      trueValue: control.config?.trueValue || "1",
      falseValue: control.config?.falseValue || "0",
      pushValue: control.config?.pushValue || "1",
      inputExample: control.config?.inputExample || "",
      sliderSteps: control.config?.sliderSteps || 2,
      sliderValues: (control.config?.sliderValues || []).join(","),
    });
    setEditIdx(idx);
    setOpen(true);
  };

  // Save edited control
  const saveEdit = () => {
    if (!form.name.trim()) {
      alert("Please enter a control name.");
      return;
    }
    let payload = {
      name: form.name,
      type: form.type,
      topic: form.topic,
      retained: !!form.retained,
      config: {
        trueValue: form.trueValue,
        falseValue: form.falseValue,
        pushValue: form.pushValue,
        inputExample: form.inputExample,
      },
    };
    if (form.type === "slider") {
      const values = form.sliderValues
        .split(",")
        .map((v) => v.trim())
        .filter(Boolean);
      payload.config.sliderSteps = Number(form.sliderSteps);
      payload.config.sliderValues = values;
    }
    updateControl(
      project.id,
      area.id,
      device.id,
      device.controls[editIdx].id,
      payload
    );
    setOpen(false);
    setEditIdx(null);
    setForm({
      name: "",
      type: "push",
      topic: "control",
      retained: false,
      trueValue: "1",
      falseValue: "0",
      pushValue: "1",
      inputExample: "",
      sliderSteps: 2,
      sliderValues: "0,1",
    });
  };

  return (
    <Stack spacing={2} sx={{ mt: 1 }}>
      <Stack
        direction="row"
        spacing={1}
        alignItems="center"
        justifyContent="space-between"
      >
        <Typography variant="subtitle1" fontWeight={600}>
          Controls
        </Typography>
        <Button
          size="small"
          variant="outlined"
          onClick={() => {
            setForm({
              name: "",
              type: "push",
              topic: "control",
              retained: false,
              trueValue: "1",
              falseValue: "0",
              pushValue: "1",
              inputExample: "",
              sliderSteps: 2,
              sliderValues: "0,1",
            });
            setEditIdx(null);
            setOpen(true);
          }}
          sx={{ borderRadius: 2, textTransform: "none" }}
        >
          + Add
        </Button>
      </Stack>

      <Stack spacing={1}>
        {device.controls?.length === 0 && (
          <Typography color="text.secondary" fontSize={14}>
            No controls added yet.
          </Typography>
        )}
        {device.controls?.map((c, idx) => (
          <Paper
            key={c.id}
            elevation={1}
            sx={{
              p: 2,
              borderRadius: 2,
              display: "flex",
              alignItems: "center",
              gap: 2,
              flexWrap: "wrap",
              bgcolor: (theme) =>
                theme.palette.mode === "dark"
                  ? "background.default"
                  : "#f7f5ff",
            }}
          >
            <Box sx={{ flex: 1, minWidth: 120 }}>
              <Typography fontWeight={500} fontSize={15}>
                {c.name || c.type.charAt(0).toUpperCase() + c.type.slice(1)}
              </Typography>
              <Typography
                variant="caption"
                color="text.secondary"
                sx={{ wordBreak: "break-all" }}
              >
                Topic: <b>{c.topic}</b>
              </Typography>
            </Box>

            {c.type === "push" && (
              <Button
                onClick={() => handleTrigger(c, c.config.pushValue)}
                variant="contained"
                size="small"
                startIcon={<SendIcon />}
                sx={{ borderRadius: 2, minWidth: 80 }}
              >
                Push
              </Button>
            )}
            {c.type === "toggle" && (
              <Stack direction="row" spacing={1} alignItems="center">
                <FormControlLabel
                  control={
                    <Switch
                      checked={!!inputValues[c.id]}
                      onChange={(_, checked) => {
                        setInputValues((prev) => ({
                          ...prev,
                          [c.id]: checked,
                        }));
                        handleTrigger(
                          c,
                          checked ? c.config.trueValue : c.config.falseValue
                        );
                      }}
                      color="primary"
                    />
                  }
                  label={!!inputValues[c.id] ? "On" : "Off"}
                  sx={{ mr: 1 }}
                />
              </Stack>
            )}
            {c.type === "input" && (
              <Stack direction="row" spacing={1} alignItems="center">
                <TextField
                  size="small"
                  placeholder={c.config.inputExample || "Enter value"}
                  value={inputValues[c.id] || ""}
                  onChange={(e) =>
                    setInputValues((prev) => ({
                      ...prev,
                      [c.id]: e.target.value,
                    }))
                  }
                  sx={{ minWidth: 100 }}
                  InputProps={{
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton
                          color="primary"
                          size="small"
                          onClick={() => {
                            handleTrigger(c, inputValues[c.id] || "");
                            setInputValues((prev) => ({
                              ...prev,
                              [c.id]: "",
                            }));
                          }}
                          disabled={!inputValues[c.id]}
                        >
                          <SendIcon fontSize="small" />
                        </IconButton>
                      </InputAdornment>
                    ),
                  }}
                />
              </Stack>
            )}
            {c.type === "slider" && (
              <Stack
                direction="row"
                spacing={2}
                alignItems="center"
                sx={{ minWidth: 180, width: "100%", px: 2 }}
              >
                <Slider
                  value={
                    typeof inputValues[c.id] === "number"
                      ? inputValues[c.id]
                      : 0
                  }
                  min={0}
                  max={(c.config.sliderValues?.length || 2) - 1}
                  step={1}
                  marks={
                    c.config.sliderValues
                      ? c.config.sliderValues.map((v, i) => ({
                          value: i,
                          label: v,
                        }))
                      : [
                          { value: 0, label: "0" },
                          { value: 1, label: "1" },
                        ]
                  }
                  valueLabelDisplay="auto"
                  onChange={(_, v) => {
                    setInputValues((prev) => ({
                      ...prev,
                      [c.id]: v,
                    }));
                    handleTrigger(c, c.config.sliderValues?.[v] ?? "");
                  }}
                  sx={{ flex: 1, mr: 1 }}
                />
              </Stack>
            )}

            <Box>
              <IconButton
                onClick={() => handleEdit(c, idx)}
                size="small"
                sx={{ ml: 0.5 }}
                color="primary"
              >
                <EditIcon fontSize="small" />
              </IconButton>
              <IconButton
                onClick={() => {
                  if (window.confirm("Delete control?"))
                    deleteControl(project.id, area.id, device.id, c.id);
                }}
                size="small"
                sx={{ ml: 0.5, color: (theme) => theme.palette.error.light }}
              >
                <DeleteIcon fontSize="small" />
              </IconButton>
            </Box>
          </Paper>
        ))}
      </Stack>

      <Dialog
        open={open}
        onClose={() => {
          setOpen(false);
          setEditIdx(null);
        }}
        maxWidth="xs"
        fullWidth
      >
        <DialogTitle>
          {editIdx !== null ? "Edit Control" : "Add Control"}
        </DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 1 }}>
            <TextField
              label="Control Name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              fullWidth
              required
            />
            <TextField
              select
              label="Type"
              value={form.type}
              onChange={(e) => setForm({ ...form, type: e.target.value })}
              fullWidth
            >
              {CONTROL_TYPES.map((t) => (
                <MenuItem key={t} value={t}>
                  {t.charAt(0).toUpperCase() + t.slice(1)}
                </MenuItem>
              ))}
            </TextField>

            <TextField
              label="Topic (without deviceId prefix)"
              value={form.topic}
              onChange={(e) => setForm({ ...form, topic: e.target.value })}
              fullWidth
            />
            <FormControlLabel
              control={
                <Switch
                  checked={form.retained}
                  onChange={(e) =>
                    setForm({ ...form, retained: e.target.checked })
                  }
                />
              }
              label="Retained"
            />

            {form.type === "push" && (
              <TextField
                label="Push Value"
                value={form.pushValue}
                onChange={(e) =>
                  setForm({ ...form, pushValue: e.target.value })
                }
                fullWidth
              />
            )}
            {form.type === "toggle" && (
              <Stack direction="row" spacing={1}>
                <TextField
                  label="True value"
                  value={form.trueValue}
                  onChange={(e) =>
                    setForm({ ...form, trueValue: e.target.value })
                  }
                  fullWidth
                />
                <TextField
                  label="False value"
                  value={form.falseValue}
                  onChange={(e) =>
                    setForm({ ...form, falseValue: e.target.value })
                  }
                  fullWidth
                />
              </Stack>
            )}
            {form.type === "input" && (
              <TextField
                label="Input Example (placeholder)"
                value={form.inputExample}
                onChange={(e) =>
                  setForm({ ...form, inputExample: e.target.value })
                }
                fullWidth
              />
            )}
            {form.type === "slider" && (
              <Stack spacing={1}>
                <TextField
                  label="Number of Steps"
                  type="number"
                  inputProps={{ min: 2 }}
                  value={form.sliderSteps}
                  onChange={(e) => {
                    let steps = Math.max(2, Number(e.target.value) || 2);
                    setForm((prev) => ({
                      ...prev,
                      sliderSteps: steps,
                    }));
                  }}
                  fullWidth
                />
                <TextField
                  label="Step Values (comma separated)"
                  value={form.sliderValues}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      sliderValues: e.target.value,
                    }))
                  }
                  helperText="e.g. 0, 25, 50, 100"
                  fullWidth
                />
              </Stack>
            )}
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button
            onClick={() => {
              setOpen(false);
              setEditIdx(null);
            }}
          >
            Cancel
          </Button>
          <Button
            variant="contained"
            onClick={editIdx !== null ? saveEdit : add}
          >
            {editIdx !== null ? "Save" : "Add"}
          </Button>
        </DialogActions>
      </Dialog>
    </Stack>
  );
}
