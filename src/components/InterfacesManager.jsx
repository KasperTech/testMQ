import React, { useEffect, useState } from "react";
import {
  Stack,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  MenuItem,
  IconButton,
  Box,
  Paper,
  Typography,
} from "@mui/material";
import { useProjects } from "../contexts/ProjectsContext";
import DeleteIcon from "@mui/icons-material/Delete";
import EditIcon from "@mui/icons-material/Edit";
import LightbulbIcon from "@mui/icons-material/Lightbulb";

const TYPES = ["text", "bulb", "indicator"];

export default function InterfacesManager({
  project,
  area,
  device,
  subscribeFn,
  unsubscribeFn,
  mqttClientRef,
}) {
  const { addInterface, deleteInterface, updateInterface } = useProjects();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    name: "",
    type: "text",
    topic: "state",
    key: "",
    onValue: "1",
    mapJson: '{"1":"green","0":"gray"}',
  });
  const [editIdx, setEditIdx] = useState(null);
  const [liveStates, setLiveStates] = useState({});
  const [receivedData, setReceivedData] = useState({});

  useEffect(() => {
    const client = mqttClientRef?.current;
    const topics = (device.interfaces || []).map(
      (it) => `${device.deviceId}/${it.config.topic}`
    );
    topics.forEach((topic) => {
      if (client) subscribeFn(topic);
      // Fetch retained message if possible
      if (client && client.connected) {
        try {
          client.publish(topic, "", { qos: 0, retain: false });
        } catch (e) {
          // ignore if not supported
        }
      }
    });
    return () => {
      topics.forEach((t) => unsubscribeFn(t));
    };
  }, [device.interfaces, mqttClientRef?.current]);

  useEffect(() => {
    const client = mqttClientRef?.current;
    if (!client) return;
    const handler = (topic, payload) => {
      try {
        const parsed = JSON.parse(payload);
        const data = parsed?.data;
        setReceivedData((s) => ({ ...s, [topic]: parsed }));
        setLiveStates((s) => ({ ...s, [topic]: data }));
      } catch (e) {
        setReceivedData((s) => ({ ...s, [topic]: payload }));
        setLiveStates((s) => ({ ...s, [topic]: payload }));
      }
    };
    client.on("message", handler);
    return () => client.off("message", handler);
  }, [mqttClientRef?.current]);

  const handleAddOrEdit = () => {
    let map = {};
    try {
      map = form.mapJson ? JSON.parse(form.mapJson) : {};
    } catch (e) {
      alert("mapJson must be valid JSON");
      return;
    }
    const inf = {
      name: form.name,
      type: form.type,
      config: {
        topic: form.topic,
        key: form.key,
        onValue: form.onValue,
        map: map,
      },
    };
    if (editIdx !== null) {
      updateInterface(
        project.id,
        area.id,
        device.id,
        device.interfaces[editIdx].id,
        inf
      );
    } else {
      addInterface(project.id, area.id, device.id, inf);
    }
    setOpen(false);
    setEditIdx(null);
    setForm({
      name: "",
      type: "text",
      topic: "state",
      key: "",
      onValue: "1",
      mapJson: '{"1":"green","0":"gray"}',
    });
  };

  const handleEdit = (it, idx) => {
    setForm({
      name: it.name || "",
      type: it.type,
      topic: it.config.topic,
      key: it.config.key || "",
      onValue: it.config.onValue || "1",
      mapJson: it.config.map
        ? JSON.stringify(it.config.map)
        : '{"1":"green","0":"gray"}',
    });
    setEditIdx(idx);
    setOpen(true);
  };

  const renderInterface = (it) => {
    const fullTopic = `${device.deviceId}/${it.config.topic}`;
    const value = liveStates[fullTopic];

    if (it.type === "text") {
      if (it.config.key) {
        const checkKey = it.config.key;
        if (
          receivedData[fullTopic] &&
          typeof receivedData[fullTopic] === "object" &&
          checkKey in receivedData[fullTopic]
        ) {
          return (
            <Typography
              variant="h6"
              color="text.secondary"
              sx={{ wordBreak: "break-all", fontWeight: 700 }}
            >
              {String(receivedData[fullTopic][checkKey])}
            </Typography>
          );
        }
      }
      const display =
        value && typeof value === "object"
          ? JSON.stringify(value)
          : String(value || "");
      return (
        <Typography
          variant="body2"
          color="text.secondary"
          sx={{ wordBreak: "break-all" }}
        >
          {display}
        </Typography>
      );
    }
    if (it.type === "bulb") {
      const on = String(value) === String(it.config.onValue);
      return (
        <LightbulbIcon
          sx={{
            fontSize: 28,
            color: on ? "warning.main" : "grey.700",
            filter: on
              ? "drop-shadow(0 0 8px #ffd600) drop-shadow(0 0 2px #fff176)"
              : "none",
            transition: "color 0.2s, filter 0.2s",
            mx: 1,
          }}
        />
      );
    }
    if (it.type === "indicator") {
      const map = it.config.map || {};
      const color = map[String(value)] || "#888";
      return (
        <Box
          sx={{
            width: 24,
            height: 24,
            borderRadius: "50%", // Make it round
            bgcolor: color,
            border: "2px solid",
            borderColor: "#ccc",
            mx: 1,
            boxShadow:
              color !== "#888"
                ? `0 0 12px 2px ${color}, 0 0 4px 1px ${color}`
                : "none", // Glowing effect if mapped
            transition: "box-shadow 0.2s, background 0.2s",
          }}
        />
      );
    }
    return null;
  };

  return (
    <Stack spacing={2} sx={{ mt: 1 }}>
      <Stack direction="row" justifyContent="space-between" alignItems="center">
        <Typography variant="subtitle1" fontWeight={600}>
          Interfaces
        </Typography>
        <Button
          size="small"
          variant="outlined"
          onClick={() => {
            setForm({
              name: "",
              type: "text",
              topic: "state",
              key: "",
              onValue: "1",
              mapJson: '{"1":"green","0":"gray"}',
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
        {(device.interfaces || []).length === 0 && (
          <Typography color="text.secondary" fontSize={14}>
            No interfaces added yet.
          </Typography>
        )}
        {(device.interfaces || []).map((it, idx) => (
          <Paper
            key={it.id}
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
                {it.name || it.type.charAt(0).toUpperCase() + it.type.slice(1)}
              </Typography>
              <Typography
                variant="caption"
                color="text.secondary"
                sx={{ wordBreak: "break-all" }}
              >
                Topic: <b>{it.config.topic}</b>
              </Typography>
            </Box>
            {renderInterface(it)}
            <Box>
              <IconButton
                onClick={() => handleEdit(it, idx)}
                size="small"
                color="primary"
                sx={{ ml: 0.5 }}
              >
                <EditIcon fontSize="small" />
              </IconButton>
              <IconButton
                onClick={() => {
                  if (window.confirm("Delete interface?"))
                    deleteInterface(project.id, area.id, device.id, it.id);
                }}
                size="small"
                sx={{ color: (theme) => theme.palette.error.light, ml: 0.5 }}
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
          {editIdx !== null ? "Edit Interface" : "Add Interface"}
        </DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 1 }}>
            <TextField
              label="Interface Name"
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
              {TYPES.map((t) => (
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
            <TextField
              label="Key (optional, for JSON objects)"
              value={form.key}
              onChange={(e) => setForm({ ...form, key: e.target.value })}
              fullWidth
            />
            {form.type === "bulb" && (
              <TextField
                label="On Value (for bulb)"
                value={form.onValue}
                onChange={(e) => setForm({ ...form, onValue: e.target.value })}
                fullWidth
              />
            )}
            {form.type === "indicator" && (
              <TextField
                label='Map JSON (for indicator) e.g. {"1":"green","0":"red"}'
                value={form.mapJson}
                onChange={(e) => setForm({ ...form, mapJson: e.target.value })}
                multiline
                fullWidth
              />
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
          <Button variant="contained" onClick={handleAddOrEdit}>
            {editIdx !== null ? "Save" : "Add"}
          </Button>
        </DialogActions>
      </Dialog>
    </Stack>
  );
}
