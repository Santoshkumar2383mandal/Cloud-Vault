import {
  Box,
  Container,
  Paper,
  TextField,
  Typography,
  Link,
  CircularProgress,
  Stack,
  InputAdornment,
} from "@mui/material";
import { EmailIcon, LockResetIcon } from "@/components/ui/Icons";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useNavigate } from "react-router-dom";
import { useForgotPasswordMutation } from "@/services/authApi";
import { toast } from "react-toastify";
import { getApiErrorMessage } from "@/utils/getApiErrorMessage";
import { GradientButton } from "@/components/common/styled-buttons";
import { authStyles as styles } from "@/styles/auth.styles";

const forgotPasswordSchema = z.object({
  email: z.string().email("Enter a valid email address"),
});

type ForgotPasswordFormData = z.infer<typeof forgotPasswordSchema>;

export default function ForgotPassword() {
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ForgotPasswordFormData>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: {
      email: "",
    },
  });

  const [forgotPasswordMutation] = useForgotPasswordMutation();

  const onSubmit = async (data: ForgotPasswordFormData) => {
    try {
      await forgotPasswordMutation({ email: data.email }).unwrap();
      toast.success("Password reset link has been sent to your email!");
    } catch (error: unknown) {
      toast.error(getApiErrorMessage(error, "Failed to send reset link."));
    }
  };

  return (
    <Box sx={styles.mainContainer}>
      <Container maxWidth="xs">
        <Paper elevation={0} sx={styles.paper}>
          <Box sx={styles.iconBox}>
            <LockResetIcon sx={{ fontSize: 28, color: "#fff" }} />
          </Box>
          <Typography
            variant="h4"
            fontWeight={800}
            gutterBottom
            letterSpacing={-0.5}
          >
            Forgot Password
          </Typography>
          <Typography variant="body2" color="text.secondary" mb={4}>
            Enter your email to receive a reset link
          </Typography>

          <form onSubmit={handleSubmit(onSubmit)}>
            <Stack spacing={3}>
              <TextField
                fullWidth
                label="Email"
                placeholder="Enter your email"
                {...register("email")}
                error={!!errors.email}
                helperText={errors.email?.message}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <EmailIcon sx={{ color: "#94A3B8" }} />
                    </InputAdornment>
                  ),
                }}
              />

              <GradientButton
                fullWidth
                size="large"
                type="submit"
                disabled={isSubmitting}
                sx={{ py: 1.5, borderRadius: 2.5 }}
              >
                {isSubmitting ? (
                  <CircularProgress size={24} color="inherit" />
                ) : (
                  "Send Reset Link"
                )}
              </GradientButton>
            </Stack>
          </form>

          <Box mt={4}>
            <Typography variant="body2" color="text.secondary">
              Remember your password?{" "}
              <Link onClick={() => navigate("/login")} sx={styles.signInLink}>
                Sign In
              </Link>
            </Typography>
          </Box>
        </Paper>
      </Container>
    </Box>
  );
}
