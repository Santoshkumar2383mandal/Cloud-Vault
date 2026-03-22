import type { SxProps, Theme } from "@mui/material";

export const authStyles: Record<string, SxProps<Theme>> = {
  mainContainer: {
    minHeight: "100vh",
    display: "flex",
    alignItems: "center",
    py: 4,
    background:
      "linear-gradient(135deg, #F8FAFC 0%, #EEF2FF 50%, #F1F5F9 100%)",
  },
  paper: {
    p: { xs: 4, sm: 5 },
    borderRadius: 4,
    textAlign: "center",
    background: "rgba(255, 255, 255, 0.9)",
    backdropFilter: "blur(20px)",
    border: "1px solid rgba(226, 232, 240, 0.6)",
    boxShadow:
      "0 20px 50px -12px rgba(0, 0, 0, 0.08), 0 4px 16px rgba(0, 0, 0, 0.02)",
    animation: "fadeInUp 0.5s ease-out",
  },
  iconBox: {
    width: 56,
    height: 56,
    background: "linear-gradient(135deg, #6366f1, #8b5cf6)",
    borderRadius: 3,
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    mx: "auto",
    mb: 3,
    boxShadow: "0 4px 14px rgba(99, 102, 241, 0.3)",
  },
  submitButton: {
    py: 1.5,
    borderRadius: 2.5,
  },
  forgotLink: {
    color: "#6366f1",
    textDecoration: "none",
    fontWeight: 600,
    cursor: "pointer",
    transition: "color 0.2s ease",
    "&:hover": {
      color: "#4F46E5",
      textDecoration: "underline",
    },
  },
  createAccountLink: {
    cursor: "pointer",
    fontWeight: 700,
    color: "#6366f1",
    textDecoration: "none",
    transition: "color 0.2s ease",
    "&:hover": {
      color: "#4F46E5",
      textDecoration: "underline",
    },
  },
  signInLink: {
    cursor: "pointer",
    fontWeight: 700,
    color: "#6366f1",
    textDecoration: "none",
    transition: "color 0.2s ease",
    "&:hover": {
      color: "#4F46E5",
      textDecoration: "underline",
    },
  },
  socialBtn: {
    borderRadius: 2.5,
    py: 1.25,
    borderColor: "#E2E8F0",
    borderWidth: "1.5px",
    color: "#475569",
    fontWeight: 600,
    transition: "all 0.2s ease",
    "&:hover": {
      borderColor: "#CBD5E1",
      bgcolor: "#F8FAFC",
      transform: "translateY(-1px)",
    },
  },
};
