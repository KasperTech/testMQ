import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { Box, AppBar, Toolbar, Typography } from "@mui/material";
import ProjectsProvider from "./contexts/ProjectsContext";
import ProjectListDrawer from "./components/ProjectList";
import Dashboard from "./pages/Dashboard";
import ProjectPage from "./pages/ProjectPage";

export default function App() {
  return (
    <ProjectsProvider>
      <Router>
        <Box sx={{ display: "flex", height: "100vh" }}>
          <AppBar position="fixed" sx={{ zIndex: (t) => t.zIndex.drawer + 1 }}>
            <Toolbar>
              <Typography variant="h6" noWrap>
                testMQ
              </Typography>
            </Toolbar>
          </AppBar>

          <ProjectListDrawer />

          <Box component="main" sx={{ flexGrow: 1, p: 3, mt: 8 }}>
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/project/:projectId" element={<ProjectPage />} />
            </Routes>
          </Box>
        </Box>
      </Router>
    </ProjectsProvider>
  );
}
