import { Box, Container, Typography, Button, Stack } from "@mui/material";
import { CloudUploadOutlined, ArrowForward } from "@mui/icons-material";
import { useNavigate } from "react-router-dom";
import { miscStyles as styles } from "@/styles/misc.styles";

export default function Home() {
  const navigate = useNavigate();

  return (
    <Container maxWidth="md">
      <Box sx={styles.hero}>
        <Box sx={styles.heroIconBox}>
          <CloudUploadOutlined sx={{ fontSize: 40, color: "#fff" }} />
        </Box>

        <Typography variant="h1" fontWeight={800} sx={styles.heading}>
          Your files.{" "}
          <Box
            component="span"
            sx={{
              background: "linear-gradient(135deg, #6366f1, #8b5cf6)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
            }}
          >
            Everywhere.
          </Box>
        </Typography>

        <Typography
          variant="h6"
          color="text.secondary"
          fontWeight={400}
          sx={styles.heroSubtitle}
        >
          Store, share, and access your files from anywhere. Secure cloud
          storage with a beautiful, modern interface.
        </Typography>

        <Stack
          direction={{ xs: "column", sm: "row" }}
          spacing={2}
          justifyContent="center"
        >
          <Button
            variant="contained"
            size="large"
            endIcon={<ArrowForward />}
            onClick={() => navigate("/signup")}
            sx={styles.ctaButton}
          >
            Get Started Free
          </Button>
          <Button
            variant="outlined"
            size="large"
            onClick={() => navigate("/login")}
            sx={styles.secondaryButton}
          >
            Sign In
          </Button>
        </Stack>
      </Box>
    </Container>
  );
}
