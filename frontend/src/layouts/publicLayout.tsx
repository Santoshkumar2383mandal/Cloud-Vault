import { Outlet, useNavigate } from "react-router-dom";
import {
  AppBar,
  Toolbar,
  Typography,
  Button,
  Container,
  Box,
  Stack,
  CircularProgress,
} from "@mui/material";
import { Suspense } from "react";
import { layoutStyles as styles } from "@/styles/layout.styles";

const NAV_ITEMS = [
  { label: "Home", path: "/" },
  { label: "About", path: "/about" },
];

export default function PublicLayout() {
  const navigate = useNavigate();

  return (
    <Box sx={styles.publicRoot}>
      <AppBar
        position="sticky"
        color="inherit"
        elevation={0}
        sx={styles.publicAppBar}
      >
        <Container maxWidth="lg">
          <Toolbar disableGutters sx={styles.publicToolbar}>
            <Typography
              variant="h6"
              fontWeight={800}
              sx={styles.publicLogo}
              onClick={() => navigate("/")}
            >
              ☁ CloudVault
            </Typography>

            <Stack direction="row" spacing={1} sx={styles.publicNavStack}>
              {NAV_ITEMS.map((item) => (
                <Button
                  key={item.label}
                  color="inherit"
                  onClick={() => navigate(item.path)}
                  sx={styles.publicNavButton}
                >
                  {item.label}
                </Button>
              ))}
            </Stack>

            <Stack direction="row" spacing={1.5}>
              <Button
                variant="text"
                onClick={() => navigate("/login")}
                sx={styles.publicSignInButton}
              >
                Sign In
              </Button>
              <Button
                variant="contained"
                onClick={() => navigate("/signup")}
                sx={styles.publicGetStartedButton}
              >
                Get Started
              </Button>
            </Stack>
          </Toolbar>
        </Container>
      </AppBar>

      <Box component="main" sx={styles.publicMain}>
        <Suspense
          fallback={
            <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
              <CircularProgress />
            </Box>
          }
        >
          <Outlet />
        </Suspense>
      </Box>
    </Box>
  );
}
