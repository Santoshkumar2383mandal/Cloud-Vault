import { CircularProgress, Box, Typography } from "@mui/material";
import { miscStyles as styles } from "@/styles/misc.styles";

export default function Loading() {
  return (
    <Box sx={styles.loadingWrapper}>
      <Box sx={styles.spinnerBox}>
        <CircularProgress size={44} thickness={3} sx={{ color: "#6366f1" }} />
      </Box>
      <Typography variant="body2" color="text.secondary" fontWeight={500}>
        Loading...
      </Typography>
    </Box>
  );
}
