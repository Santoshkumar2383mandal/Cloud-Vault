import {
  Box,
  Container,
  Paper,
  TextField,
  Typography,
  Stack,
  CircularProgress,
  InputAdornment,
} from "@mui/material";
import { LockOpenIcon, LockIcon } from "@/components/ui/Icons";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useNavigate, useParams } from "react-router-dom";
import { useResetPasswordMutation } from "@/services/authApi";
import { toast } from "react-toastify";
import { getApiErrorMessage } from "@/utils/getApiErrorMessage";
import { GradientButton } from "@/components/common/styled-buttons";
import { authStyles as styles } from "@/styles/auth.styles";

const resetPasswordSchema = z
  .object({
    newPassword: z.string().min(8, "Password must be at least 8 characters"),
    confirmPassword: z
      .string()
      .min(8, "Password must be at least 8 characters"),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "Passwords don't match",
    path: ["confirmPassword"],
  });

type ResetPasswordFormData = z.infer<typeof resetPasswordSchema>;

export default function ResetPassword() {
  const { token } = useParams<{ token: string }>();
  const navigate = useNavigate();
  const [resetPasswordMutation, { isLoading: loading }] = useResetPasswordMutation();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ResetPasswordFormData>({
    resolver: zodResolver(resetPasswordSchema),
  });

  const onSubmit = async (data: ResetPasswordFormData) => {
    if (!token) {
      toast.error("Invalid or missing reset token");
      return;
    }

    try {
      await resetPasswordMutation({
        token,
        password: data.newPassword,
      }).unwrap();

      toast.success("Password reset successful! You can now login.");
      navigate("/login");
    } catch (error: unknown) {
      toast.error(getApiErrorMessage(error, "Failed to reset password"));
    }
  };

  if (!token) {
    return (
      <Box sx={styles.mainContainer}>
        <Container maxWidth="xs">
          <Paper elevation={0} sx={styles.paper}>
            <Box
              sx={{
                ...styles.iconBox,
                background: "linear-gradient(135deg, #EF4444, #DC2626)",
              }}
            >
              <LockIcon sx={{ fontSize: 28, color: "#fff" }} />
            </Box>
            <Typography
              variant="h5"
              fontWeight={700}
              color="error"
              gutterBottom
            >
              Invalid Reset Link
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 4 }}>
              The password reset link is invalid or has expired.
            </Typography>
            <GradientButton
              fullWidth
              size="large"
              sx={{ py: 1.5, borderRadius: 2.5 }}
              onClick={() => navigate("/forgot-password")}
            >
              Request New Link
            </GradientButton>
          </Paper>
        </Container>
      </Box>
    );
  }

  return (
    <Box sx={styles.mainContainer}>
      <Container maxWidth="xs">
        <Paper elevation={0} sx={styles.paper}>
          <Box sx={styles.iconBox}>
            <LockOpenIcon sx={{ fontSize: 28, color: "#fff" }} />
          </Box>
          <Typography
            variant="h4"
            fontWeight={800}
            gutterBottom
            letterSpacing={-0.5}
          >
            New Password
          </Typography>
          <Typography variant="body2" color="text.secondary" mb={4}>
            Enter your new password to secure your account
          </Typography>

          <form onSubmit={handleSubmit(onSubmit)}>
            <Stack spacing={3}>
              <TextField
                fullWidth
                type="password"
                label="New Password"
                placeholder="••••••••"
                {...register("newPassword")}
                error={!!errors.newPassword}
                helperText={errors.newPassword?.message}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <LockIcon sx={{ color: "#94A3B8" }} />
                    </InputAdornment>
                  ),
                }}
              />
              <TextField
                fullWidth
                type="password"
                label="Confirm Password"
                placeholder="••••••••"
                {...register("confirmPassword")}
                error={!!errors.confirmPassword}
                helperText={errors.confirmPassword?.message}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <LockIcon sx={{ color: "#94A3B8" }} />
                    </InputAdornment>
                  ),
                }}
              />

              <GradientButton
                fullWidth
                size="large"
                type="submit"
                disabled={loading}
                sx={{ py: 1.5, borderRadius: 2.5 }}
              >
                {loading ? (
                  <CircularProgress size={24} color="inherit" />
                ) : (
                  "Reset Password"
                )}
              </GradientButton>
            </Stack>
          </form>
        </Paper>
      </Container>
    </Box>
  );
}
