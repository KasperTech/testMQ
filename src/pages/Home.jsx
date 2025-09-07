import { Box } from "@mui/material";
import ProjectList from "../components/ProjectList";
import logo from "../assets/logo.png";

const Home = () => {
  return (
    <Box
      sx={{
        display: "flex",
        height: "100vh",
        flexDirection: "column",
        justifyContent: "center",
        alignItems: "center",
      }}
    >
      <Box
        component="img"
        src={logo}
        alt="Logo"
        sx={{ mb: 4, width: "80%", maxWidth: 400 }}
      />
      <Box sx={{ width: "80%", maxWidth: 600 }}>
        <ProjectList />
      </Box>
    </Box>
  );
};

export default Home;
