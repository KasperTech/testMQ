import React from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import { CssBaseline, ThemeProvider, createTheme } from "@mui/material";

const primary = "#614a8f";
const surface = "#121212";
const text = "#FFFDF2";

const lightTheme = createTheme({
  palette: {
    mode: "light",
    background: {
      default: text,
      paper: text,
    },
    text: {
      primary: surface,
      secondary: primary,
    },
    primary: {
      main: primary,
      contrastText: text,
    },
    secondary: {
      main: surface,
      contrastText: text,
    },
  },
  components: {
    MuiAppBar: { defaultProps: { elevation: 0 } },
  },
});

const darkTheme = createTheme({
  palette: {
    mode: "dark",
    background: {
      default: surface,
      paper: surface,
    },
    text: {
      primary: text,
      secondary: primary,
    },
    primary: {
      main: primary,
      contrastText: text,
    },
    secondary: {
      main: text,
      contrastText: surface,
    },
  },
  components: {
    MuiAppBar: { defaultProps: { elevation: 0 } },
  },
});

// Set darkTheme as default
const theme = darkTheme;

createRoot(document.getElementById("root")).render(
  <ThemeProvider theme={theme}>
    <CssBaseline />
    <App />
  </ThemeProvider>
);
