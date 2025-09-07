import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { Box, AppBar, Toolbar, Typography } from "@mui/material";
import ProjectsProvider from "./contexts/ProjectsContext";
import ProjectListDrawer from "./components/ProjectList";
import Dashboard from "./pages/Dashboard";
import ProjectPage from "./pages/ProjectPage";
import ProjectList from "./components/ProjectList";
import Home from "./pages/Home";

export default function App() {
  return (
    <ProjectsProvider>
      <Router basename="/testMQ">
        <Box component="main">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/project/:projectId" element={<ProjectPage />} />
          </Routes>
        </Box>
      </Router>
    </ProjectsProvider>
  );
}
