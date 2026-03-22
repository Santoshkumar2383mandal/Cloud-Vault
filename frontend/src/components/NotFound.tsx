import { Box, Button, Container, Typography } from "@mui/material";
import { SentimentDissatisfiedOutlined } from "@mui/icons-material";
import { useNavigate } from "react-router-dom";
import { miscStyles as styles } from "@/styles/misc.styles";

export default function NotFound() {
  const navigate = useNavigate();

  return (
    <Container maxWidth="sm">
      <Box sx={styles.wrapper}>
        <Typography variant="h1" sx={styles.bigNumber}>
          404
        </Typography>

        <SentimentDissatisfiedOutlined sx={styles.icon} />

        <Typography variant="h5" fontWeight={700} gutterBottom>
          Page not found
        </Typography>

        <Typography variant="body1" sx={styles.description}>
          The page you&apos;re looking for doesn&apos;t exist or may have been
          moved.
        </Typography>

        <Button
          variant="contained"
          size="large"
          onClick={() => navigate("/dashboard")}
          sx={styles.button}
        >
          Go to Dashboard
        </Button>
      </Box>
    </Container>
  );
}
