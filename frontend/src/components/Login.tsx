import { useState } from "react";
import {
  Box,
  Container,
  Paper,
  Typography,
  TextField,
  Link,
  CircularProgress,
  IconButton,
  InputAdornment,
  Stack,
} from "@mui/material";
import {
  VisibilityIcon,
  VisibilityOffIcon,
  LockIcon,
  EmailIcon,
} from "@/components/ui/Icons";
import { useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { useLoginMutation } from "@/services/authApi";
import { setCredentials } from "@/store/authSlice";
import { toast } from "react-toastify";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { getApiErrorMessage } from "@/utils/getApiErrorMessage";
import { GradientButton } from "@/components/common/styled-buttons";
import { authStyles as styles } from "@/styles/auth.styles";

const loginSchema = z.object({
  email: z.string().email("Enter a valid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

type LoginFormData = z.infer<typeof loginSchema>;

export default function Login() {
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [loginMutation] = useLoginMutation();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const onSubmit = async (data: LoginFormData) => {
    try {
      const response = await loginMutation(data).unwrap();
      dispatch(setCredentials(response));
      toast.success("Welcome back!");
      // Admins go to their own dashboard; regular users go to the user dashboard
      if (response.user.role === "ADMIN") {
        navigate("/admin/overview");
      } else {
        navigate("/dashboard");
      }
    } catch (error: unknown) {
      toast.error(
        getApiErrorMessage(error, "Login failed. Please check your credentials.")
      );
    }
  };

  return (
    <Box sx={styles.mainContainer}>
      <Container maxWidth="xs">
        <Paper elevation={0} sx={styles.paper}>
          <Box sx={styles.iconBox}>
            <LockIcon sx={{ fontSize: 28, color: "#fff" }} />
          </Box>
          <Typography
            variant="h4"
            fontWeight={800}
            gutterBottom
            letterSpacing={-0.5}
          >
            Welcome back
          </Typography>
          <Typography variant="body2" color="text.secondary" mb={4}>
            Sign in to your CloudVault account
          </Typography>

          <form onSubmit={handleSubmit(onSubmit)}>
            <Stack spacing={2.5}>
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

              <Box>
                <TextField
                  fullWidth
                  label="Password"
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••"
                  {...register("password")}
                  error={!!errors.password}
                  helperText={errors.password?.message}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <LockIcon sx={{ color: "#94A3B8" }} />
                      </InputAdornment>
                    ),
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton
                          onClick={() => setShowPassword(!showPassword)}
                          edge="end"
                          size="small"
                        >
                          {showPassword ? (
                            <VisibilityOffIcon />
                          ) : (
                            <VisibilityIcon />
                          )}
                        </IconButton>
                      </InputAdornment>
                    ),
                  }}
                />
                <Box display="flex" justifyContent="flex-end" mt={1}>
                  <Link
                    component="button"
                    type="button"
                    variant="body2"
                    onClick={() => navigate("/forgot-password")}
                    sx={styles.forgotLink}
                  >
                    Forgot Password?
                  </Link>
                </Box>
              </Box>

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
                  "Sign In"
                )}
              </GradientButton>
            </Stack>
          </form>

          <Box mt={4}>
            <Typography variant="body2" color="text.secondary">
              Don&apos;t have an account?{" "}
              <Link
                onClick={() => navigate("/signup")}
                sx={styles.createAccountLink}
              >
                Create Account
              </Link>
            </Typography>
          </Box>
        </Paper>
      </Container>
    </Box>
  );
}
