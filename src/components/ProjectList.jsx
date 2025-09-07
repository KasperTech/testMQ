import React, { useState } from "react";
import {
  List,
  ListItem,
  ListItemText,
  Divider,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Stack,
  Button,
  Switch,
  FormControlLabel,
  Paper,
  Typography,
  Box,
  MenuItem,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import DeleteIcon from "@mui/icons-material/Delete";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import AssignmentTurnedInIcon from "@mui/icons-material/AssignmentTurnedIn";
import PasteIcon from "@mui/icons-material/ContentPaste";
import { useProjects } from "../contexts/ProjectsContext";
import { useNavigate, useLocation } from "react-router-dom";

export default function ProjectList() {
  const { projects, createProject, deleteProject } = useProjects();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    name: "",
    brokerName: "",
    protocol: "wss://",
    host: "",
    port: "",
    username: "",
    password: "",
    validateCert: true,
  });
  const [jsonDialog, setJsonDialog] = useState(false);
  const [jsonPasteDialog, setJsonPasteDialog] = useState(false);
  const [jsonPasteValue, setJsonPasteValue] = useState("");
  const [copySuccess, setCopySuccess] = useState(null);
  const navigate = useNavigate();
  const location = useLocation();

  const handleCreate = () => {
    if (!form.name.trim()) {
      alert("Please add a project name");
      return;
    }
    const p = createProject(form);
    setOpen(false);
    setForm({
      name: "",
      brokerName: "",
      protocol: "wss://",
      host: "",
      port: "",
      username: "",
      password: "",
      validateCert: true,
    });
    navigate(`/project/${p.id}`);
  };

  const handleCopyJson = async (project) => {
    try {
      await navigator.clipboard.writeText(JSON.stringify(project, null, 2));
      setCopySuccess(project.id);
      setTimeout(() => setCopySuccess(null), 1200);
    } catch {
      alert("Failed to copy JSON");
    }
  };

  const handlePasteJson = () => {
    try {
      const parsed = JSON.parse(jsonPasteValue);
      if (!parsed.name) {
        alert("Invalid project JSON: missing name");
        return;
      }
      const p = createProject(parsed, true); // true = fromJson (if you want to handle differently)
      setJsonPasteDialog(false);
      setJsonPasteValue("");
      navigate(`/project/${p.id}`);
    } catch (e) {
      alert("Invalid JSON: " + e.message);
    }
  };

  return (
    <>
      <Box sx={{ maxWidth: 400, mx: "auto", mt: 4 }}>
        {/* <List> */}
        {projects.map((p) => (
          <Paper
            key={p.id}
            elevation={location.pathname === `/project/${p.id}` ? 8 : 2}
            sx={{
              mb: 2,
              border:
                location.pathname === `/project/${p.id}`
                  ? "2px solid"
                  : "1px solid",
              borderColor:
                location.pathname === `/project/${p.id}`
                  ? "primary.main"
                  : "divider",
              cursor: "pointer",
              transition: "box-shadow 0.2s, border 0.2s",
            }}
            onClick={() => navigate(`/project/${p.id}`)}
          >
            <Box
              sx={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                p: 2,
                flexDirection: { xs: "column", sm: "row" },
                gap: { xs: 1, sm: 0 },
              }}
            >
              <Box>
                <Typography variant="h5" color="primary" fontWeight={700}>
                  {p.name}
                </Typography>
                <Typography variant="subtitle2" color="textSecondary">
                  {p.broker?.host
                    ? `${p.broker.protocol}${p.broker.host}${
                        p.broker.port ? `:${p.broker.port}` : ""
                      }`
                    : "No broker"}
                </Typography>
              </Box>
              <Box
                sx={{
                  display: "flex",
                  flexDirection: { xs: "row", sm: "row" },
                  flexWrap: { xs: "wrap", sm: "nowrap" },
                  justifyContent: "flex-end",
                  alignItems: "center",
                  width: { xs: "100%", sm: "auto" },
                  gap: 1,
                  mt: { xs: 1, sm: 0 },
                }}
              >
                <IconButton
                  edge="end"
                  onClick={async (e) => {
                    e.stopPropagation();
                    await handleCopyJson(p);
                  }}
                  title="Copy JSON"
                  color={copySuccess === p.id ? "success" : "default"}
                >
                  {copySuccess === p.id ? (
                    <AssignmentTurnedInIcon />
                  ) : (
                    <ContentCopyIcon />
                  )}
                </IconButton>
                <IconButton
                  edge="end"
                  onClick={(e) => {
                    e.stopPropagation();
                    if (window.confirm("Delete project?")) {
                      deleteProject(p.id);
                      if (location.pathname === `/project/${p.id}`)
                        navigate("/");
                    }
                  }}
                  sx={{ color: "error.light" }}
                >
                  <DeleteIcon />
                </IconButton>
              </Box>
            </Box>
          </Paper>
        ))}
        <Paper
          elevation={2}
          sx={{
            mb: 2,
            border: "2px dashed",
            borderColor: "primary.main",
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            py: 2,
            transition: "box-shadow 0.2s, border 0.2s",
          }}
          onClick={() => setOpen(true)}
        >
          <AddIcon sx={{ mr: 1 }} color="primary" />
          <Typography color="primary" fontWeight="bold">
            Create new project
          </Typography>
        </Paper>
        <Paper
          elevation={2}
          sx={{
            mb: 2,
            border: "2px dashed",
            borderColor: "secondary.main",
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            py: 2,
            transition: "box-shadow 0.2s, border 0.2s",
          }}
          onClick={() => setJsonPasteDialog(true)}
        >
          <PasteIcon sx={{ mr: 1 }} color="secondary" />
          <Typography color="secondary" fontWeight="bold">
            Import project from JSON
          </Typography>
        </Paper>
        {/* </List> */}
      </Box>

      <Dialog open={open} onClose={() => setOpen(false)} fullWidth>
        <DialogTitle>Create Project</DialogTitle>
        <DialogContent>
          <Stack spacing={2} mt={1}>
            <TextField
              label="Project Name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              fullWidth
            />
            <TextField
              label="Broker Label (optional)"
              value={form.brokerName}
              onChange={(e) => setForm({ ...form, brokerName: e.target.value })}
              fullWidth
            />
            <Stack direction="row" spacing={1}>
              <TextField
                select
                label="Protocol"
                value={form.protocol}
                onChange={(e) => setForm({ ...form, protocol: e.target.value })}
                fullWidth
                sx={{ mt: 1 }}
              >
                <MenuItem value="ws://">ws://</MenuItem>
                <MenuItem value="wss://">wss://</MenuItem>
              </TextField>
              <TextField
                label="Port"
                value={form.port}
                onChange={(e) => setForm({ ...form, port: e.target.value })}
                fullWidth
              />
            </Stack>
            <TextField
              label="Host"
              value={form.host}
              onChange={(e) => setForm({ ...form, host: e.target.value })}
              fullWidth
            />
            <Stack direction="row" spacing={1}>
              <TextField
                label="Username"
                value={form.username}
                onChange={(e) => setForm({ ...form, username: e.target.value })}
                fullWidth
              />
              <TextField
                label="Password"
                value={form.password}
                type="password"
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                fullWidth
              />
            </Stack>
            <FormControlLabel
              control={
                <Switch
                  checked={form.validateCert}
                  onChange={(e) =>
                    setForm({ ...form, validateCert: e.target.checked })
                  }
                />
              }
              label="Validate Certificate"
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleCreate}>
            Create
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog
        open={jsonPasteDialog}
        onClose={() => setJsonPasteDialog(false)}
        fullWidth
      >
        <DialogTitle>Import Project from JSON</DialogTitle>
        <DialogContent>
          <TextField
            label="Paste project JSON here"
            value={jsonPasteValue}
            onChange={(e) => setJsonPasteValue(e.target.value)}
            multiline
            minRows={8}
            fullWidth
            sx={{ mt: 2 }}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setJsonPasteDialog(false)}>Cancel</Button>
          <Button
            variant="contained"
            onClick={handlePasteJson}
            disabled={!jsonPasteValue.trim()}
          >
            Import
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}
