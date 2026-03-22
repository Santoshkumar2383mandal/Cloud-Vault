import { useState } from "react";
import {
  Box,
  Container,
  Paper,
  Typography,
  TextField,
  Link,
  CircularProgress,
  Stack,
  InputAdornment,
  IconButton,
} from "@mui/material";
import {
  VisibilityIcon,
  VisibilityOffIcon,
  EmailIcon,
  UserIcon,
  LockIcon,
} from "@/components/ui/Icons";
import { useNavigate } from "react-router-dom";
import { useSignupMutation } from "@/services/authApi";
import { setCredentials } from "@/store/authSlice";
import { useDispatch } from "react-redux";
import { toast } from "react-toastify";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { getApiErrorMessage } from "@/utils/getApiErrorMessage";
import { GradientButton } from "@/components/common/styled-buttons";
import { authStyles as styles } from "@/styles/auth.styles";

const signupSchema = z.object({
  fullName: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Enter a valid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  role: z.enum(["USER", "STAFF"]),
});

type SignupFormData = z.infer<typeof signupSchema>;

export default function Signup() {
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<SignupFormData>({
    resolver: zodResolver(signupSchema),
    defaultValues: {
      role: "USER",
      fullName: "",
      email: "",
      password: "",
    },
  });

  const dispatch = useDispatch();
  const [signupMutation] = useSignupMutation();

  const onSubmit = async (data: SignupFormData) => {
    try {
      const response = await signupMutation(data).unwrap();
      dispatch(setCredentials(response));
      toast.success("Account created successfully!");
      navigate("/dashboard");
    } catch (error: unknown) {
      toast.error(getApiErrorMessage(error, "Signup failed. Please try again."));
    }
  };

  return (
    <Box sx={styles.mainContainer}>
      <Container maxWidth="xs">
        <Paper elevation={0} sx={styles.paper}>
          <Box sx={styles.iconBox}>
            <UserIcon sx={{ fontSize: 28, color: "#fff" }} />
          </Box>
          <Typography
            variant="h4"
            fontWeight={800}
            gutterBottom
            letterSpacing={-0.5}
          >
            Create Account
          </Typography>
          <Typography variant="body2" color="text.secondary" mb={4}>
            Join CloudVault and start storing
          </Typography>

          <form onSubmit={handleSubmit(onSubmit)}>
            <Stack spacing={2.5}>
              <TextField
                fullWidth
                label="Full Name"
                placeholder="Enter your full name"
                {...register("fullName")}
                error={!!errors.fullName}
                helperText={errors.fullName?.message}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <UserIcon sx={{ color: "#94A3B8" }} />
                    </InputAdornment>
                  ),
                }}
              />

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
                  "Create Account"
                )}
              </GradientButton>
            </Stack>
          </form>

          <Box mt={4}>
            <Typography variant="body2" color="text.secondary">
              Already have an account?{" "}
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
