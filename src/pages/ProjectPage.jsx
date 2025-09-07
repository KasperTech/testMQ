import React, { useEffect, useState, useRef } from "react";
import { Link, useParams } from "react-router-dom";
import {
  Paper,
  Typography,
  Stack,
  Button,
  Chip,
  Box,
  Grid,
  IconButton,
  Tooltip,
  Divider,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
} from "@mui/material";
import EditIcon from "@mui/icons-material/Edit";
import LinkIcon from "@mui/icons-material/Link";
import LinkOffIcon from "@mui/icons-material/LinkOff";
import { useProjects } from "../contexts/ProjectsContext";
import {
  connectBroker,
  subscribe,
  unsubscribe,
  publish,
} from "../services/mqttService";
import AreasManager from "../components/AreasManager";
import logo from "../assets/logo.png";
import { ArrowBack } from "@mui/icons-material";

export default function ProjectPage() {
  const { projectId } = useParams();
  const { projects, updateProject } = useProjects();

  const project = projects.find((p) => p.id === projectId);
  const [status, setStatus] = useState("disconnected");
  const clientRef = useRef(null);
  const [log, setLog] = useState([]);
  const [editOpen, setEditOpen] = useState(false);
  const [brokerForm, setBrokerForm] = useState({
    host: "",
    port: "",
    protocol: "ws://",
  });

  useEffect(() => {
    if (project) {
      setBrokerForm({
        host: project.broker?.host || "",
        port: project.broker?.port || "",
        protocol: project.broker?.protocol || "ws://",
      });
    }
  }, [project]);

  useEffect(() => {
    return () => {
      if (clientRef.current) clientRef.current.end(true);
    };
  }, []);

  const onMessage = (topic, payload) => {
    setLog((l) => [{ topic, payload, ts: Date.now() }, ...l].slice(0, 200));
  };

  const handleConnect = () => {
    if (!project) return;
    setStatus("connecting");
    const c = connectBroker(project, onMessage, (s, err) => {
      setStatus(s);
      if (s === "error")
        setLog((l) => [
          {
            topic: "_error",
            payload: String(err?.message || err),
            ts: Date.now(),
          },
          ...l,
        ]);
    });
    clientRef.current = c;
  };

  const handleDisconnect = () => {
    if (clientRef.current) {
      clientRef.current.end(true);
      clientRef.current = null;
      setStatus("disconnected");
    }
  };

  // helper to publish (topic will be prefixed by deviceId)
  const publishForDevice = (device, topic, valueObj, retained = false) => {
    if (!clientRef.current) {
      setLog((l) => [
        { topic: "_publish_error", payload: "Not connected", ts: Date.now() },
        ...l,
      ]);
      return;
    }
    const fullTopic = `${device.deviceId}/${topic}`;
    const payload = JSON.stringify({ data: valueObj, token: device.token });
    publish(clientRef.current, fullTopic, payload, retained);
    setLog((l) =>
      [{ topic: fullTopic, payload, ts: Date.now() }, ...l].slice(0, 200)
    );
  };

  const handleEditBroker = () => {
    setEditOpen(true);
  };

  const handleBrokerSave = () => {
    updateProject(project.id, {
      broker: {
        ...project.broker,
        ...brokerForm,
      },
    });
    setEditOpen(false);
  };

  if (!project)
    return (
      <Box
        sx={{
          p: 4,
          height: "100vh",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 1,
        }}
      >
        <Link to="/">
          <Box
            component="img"
            src={logo}
            alt="Logo"
            sx={{ width: "90%", maxWidth: 200, height: "auto" }}
          />
        </Link>
        <Typography variant="h5">Project not found</Typography>
        <Button
          component={Link}
          to="/"
          variant="text"
          sx={{ mt: 2 }}
          startIcon={<ArrowBack />}
        >
          Back to Projects
        </Button>
      </Box>
    );

  return (
    <Box sx={{ p: { xs: 3, md: 4 }, maxWidth: 1200, mx: "auto" }}>
      <Box>
        <Link to="/">
          <Box
            component="img"
            src={logo}
            alt="Logo"
            sx={{ width: 120, height: "auto" }}
          />
        </Link>
      </Box>
      <Paper
        elevation={3}
        sx={{
          p: { xs: 2, sm: 3 },
          mb: 3,
          borderRadius: 3,
          background: (theme) =>
            theme.palette.mode === "dark"
              ? theme.palette.background.paper
              : "#fffdf2",
        }}
      >
        <Grid
          container
          spacing={2}
          alignItems="center"
          justifyContent="space-between"
        >
          <Grid item xs={12} md={6}>
            <Typography variant="h4" fontWeight={700} gutterBottom>
              {project.name}
            </Typography>
            <Typography
              variant="subtitle2"
              color="text.secondary"
              sx={{ wordBreak: "break-all" }}
            >
              {project.broker?.protocol}
              {project.broker?.host}
              {project.broker?.port ? `:${project.broker.port}` : ""}
            </Typography>
          </Grid>
          <Grid
            item
            xs={12}
            md="auto"
            sx={{
              display: "flex",
              gap: 2,
              alignItems: "center",
              justifyContent: { xs: "flex-start", md: "flex-end" },
              mt: { xs: 2, md: 0 },
            }}
          >
            <Tooltip title="Edit Broker">
              <IconButton color="primary" onClick={handleEditBroker}>
                <EditIcon />
              </IconButton>
            </Tooltip>
            <Tooltip title={status === "connected" ? "Disconnect" : "Connect"}>
              <span>
                <IconButton
                  color={status === "connected" ? "error" : "primary"}
                  onClick={
                    status === "connected" ? handleDisconnect : handleConnect
                  }
                  disabled={status === "connecting"}
                >
                  {status === "connected" ? <LinkOffIcon /> : <LinkIcon />}
                </IconButton>
              </span>
            </Tooltip>
            <Chip
              label={status}
              color={
                status === "connected"
                  ? "success"
                  : status === "error"
                  ? "error"
                  : "default"
              }
              sx={{ fontWeight: 600, textTransform: "capitalize" }}
            />
          </Grid>
        </Grid>
      </Paper>

      <Grid container spacing={3}>
        <Grid size={{ xs: 12, md: 9 }}>
          <Paper
            elevation={2}
            sx={{
              p: { xs: 2, sm: 3 },
              borderRadius: 3,
              minHeight: 320,
              mb: { xs: 2, md: 0 },
              display: "flex",
              flexDirection: "column",
              gap: 2,
            }}
          >
            <Typography variant="h6" fontWeight={600} gutterBottom>
              Areas
            </Typography>
            <Divider sx={{ mb: 2 }} />
            <AreasManager
              project={project}
              mqttClientRef={clientRef}
              publishForDevice={publishForDevice}
              subscribeFn={(t) => subscribe(clientRef.current, t)}
              unsubscribeFn={(t) => unsubscribe(clientRef.current, t)}
            />
          </Paper>
        </Grid>
        <Grid size={{ xs: 12, md: 3 }}>
          <Paper
            elevation={2}
            sx={{
              p: { xs: 2, sm: 3 },
              borderRadius: 3,
              minHeight: 320,
              display: "flex",
              flexDirection: "column",
              gap: 2,
              overflowY: "hidden",
              maxHeight: { xs: 300, md: 500 },
            }}
          >
            <Box sx={{ overflowY: "auto" }}>
              <Typography variant="h6" fontWeight={600} gutterBottom>
                Message Log
              </Typography>
              <Divider sx={{ mb: 1 }} />
              <Box
                sx={{
                  flex: 1,
                  overflowY: "auto",
                  pr: 1,
                  maxHeight: { xs: 200, md: 400 },
                }}
              >
                {log.length === 0 && (
                  <Typography color="text.secondary" fontStyle="italic">
                    No messages yet.
                  </Typography>
                )}
                {log.map((l, i) => (
                  <Box
                    key={i}
                    sx={{
                      mb: 1,
                      p: 1,
                      borderRadius: 2,
                      bgcolor: (theme) =>
                        theme.palette.mode === "dark"
                          ? "rgba(255,253,242,0.04)"
                          : "rgba(97,74,143,0.06)",
                    }}
                  >
                    <Typography
                      variant="caption"
                      color="text.secondary"
                      sx={{ fontWeight: 500 }}
                    >
                      {new Date(l.ts).toLocaleTimeString()}
                    </Typography>
                    <Typography
                      variant="body2"
                      sx={{ wordBreak: "break-all", fontWeight: 600 }}
                      color="primary"
                    >
                      {l.topic}
                    </Typography>
                    <Typography
                      variant="body2"
                      sx={{ wordBreak: "break-all" }}
                      color="text.secondary"
                    >
                      {l.payload}
                    </Typography>
                  </Box>
                ))}
              </Box>
            </Box>
          </Paper>
        </Grid>
      </Grid>

      {/* Edit Broker Dialog */}
      <Dialog
        open={editOpen}
        onClose={() => setEditOpen(false)}
        maxWidth="xs"
        fullWidth
      >
        <DialogTitle>Edit Broker</DialogTitle>
        <DialogContent>
          <Stack spacing={2} mt={1}>
            <TextField
              label="Host"
              value={brokerForm.host}
              onChange={(e) =>
                setBrokerForm((f) => ({ ...f, host: e.target.value }))
              }
              fullWidth
            />
            <TextField
              label="Port"
              value={brokerForm.port}
              onChange={(e) =>
                setBrokerForm((f) => ({ ...f, port: e.target.value }))
              }
              fullWidth
            />
            <TextField
              label="Protocol"
              value={brokerForm.protocol}
              onChange={(e) =>
                setBrokerForm((f) => ({ ...f, protocol: e.target.value }))
              }
              fullWidth
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setEditOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleBrokerSave}>
            Save
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
