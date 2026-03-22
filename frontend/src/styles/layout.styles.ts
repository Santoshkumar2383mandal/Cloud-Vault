import type { SxProps, Theme } from "@mui/material";

export const layoutStyles: Record<string, SxProps<Theme>> = {
  root: {
    height: "100vh",
    display: "flex",
    flexDirection: "column",
    overflow: "hidden",
    bgcolor: "#F8FAFC",
  },
  appBar: {
    bgcolor: "rgba(255, 255, 255, 0.8)",
    backdropFilter: "blur(16px)",
    borderBottom: "1px solid rgba(226, 232, 240, 0.8)",
    color: "#0F172A",
    animation: "slideDown 0.3s ease-out",
  },
  toolbar: {
    justifyContent: "space-between",
    py: 0.5,
    minHeight: { xs: 56, sm: 64 },
  },
  logo: {
    cursor: "pointer",
    background: "linear-gradient(135deg, #6366f1, #8b5cf6)",
    WebkitBackgroundClip: "text",
    WebkitTextFillColor: "transparent",
    letterSpacing: -0.5,
    transition: "opacity 0.2s ease",
    "&:hover": {
      opacity: 0.8,
    },
  },
  navLinks: {
    display: { xs: "none", md: "flex" },
    gap: 0.5,
    flex: 1,
    ml: 4,
  },
  navButton: {
    color: "#64748B",
    textTransform: "none",
    fontWeight: 500,
    px: 2,
    py: 0.875,
    borderRadius: 2,
    fontSize: "0.8125rem",
    transition: "all 0.2s cubic-bezier(0.4, 0, 0.2, 1)",
    "&:hover": {
      bgcolor: "rgba(99, 102, 241, 0.04)",
      color: "#4F46E5",
      transform: "translateY(-1px)",
    },
  },
  navButtonActive: {
    color: "#4F46E5",
    bgcolor: "rgba(99, 102, 241, 0.08)",
    fontWeight: 600,
    "&:hover": {
      bgcolor: "rgba(99, 102, 241, 0.12)",
    },
  },
  userButton: {
    textTransform: "none",
    color: "#0F172A",
    borderRadius: 2.5,
    px: 1.5,
    transition: "all 0.2s ease",
    "&:hover": {
      bgcolor: "rgba(99, 102, 241, 0.04)",
    },
  },
  avatar: {
    width: 32,
    height: 32,
    background: "linear-gradient(135deg, #6366f1, #8b5cf6)",
    fontSize: "0.875rem",
    fontWeight: 600,
  },
  userInfo: {
    ml: 1.5,
    mr: 0.5,
    textAlign: "left",
    display: { xs: "none", sm: "block" },
  },
  menu: {
    "& .MuiPaper-root": {
      mt: 1,
      minWidth: 220,
      borderRadius: 3,
      border: "1px solid #E2E8F0",
      boxShadow: "0 10px 40px rgba(0, 0, 0, 0.08)",
    },
  },
  menuHeader: {
    px: 2,
    py: 1.5,
    borderBottom: "1px solid #F1F5F9",
    mb: 1,
  },
  userIdBox: {
    mt: 1.5,
    p: 1,
    bgcolor: "#F8FAFC",
    borderRadius: 2,
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    border: "1px solid #F1F5F9",
  },
  logoutItem: {
    color: "#EF4444",
    fontWeight: 500,
    mx: 1,
    borderRadius: 2,
    "&:hover": {
      bgcolor: "#FEF2F2",
    },
  },
  main: {
    flex: 1,
    minHeight: 0,
    display: "flex",
    flexDirection: "column",
    overflow: "hidden",
    animation: "fadeIn 0.4s ease-out",
  },
  container: {
    flex: 1,
    minHeight: 0,
    display: "flex",
    flexDirection: "column",
    overflow: "hidden",
  },
  loading: {
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    minHeight: 400,
  },
  toolbarPadding: {
    justifyContent: "space-between",
    py: 1,
    minHeight: { xs: 64, sm: 72 },
  },
  heroHeading: {
    fontSize: { xs: "2.5rem", md: "3.5rem" },
    letterSpacing: "-0.03em",
    lineHeight: 1.1,
    mb: 3,
    color: "#0F172A",
  },
  gradientText: {
    background: "linear-gradient(135deg, #6366f1, #8b5cf6)",
    WebkitBackgroundClip: "text",
    WebkitTextFillColor: "transparent",
  },

  // PublicLayout
  publicRoot: {
    minHeight: "100vh",
    display: "flex",
    flexDirection: "column",
    bgcolor: "#FFFFFF",
  },
  publicAppBar: {
    borderBottom: "1px solid rgba(226, 232, 240, 0.6)",
    background: "rgba(255, 255, 255, 0.85)",
    backdropFilter: "blur(16px)",
    animation: "slideDown 0.3s ease-out",
  },
  publicToolbar: {
    justifyContent: "space-between",
    minHeight: { xs: 56, sm: 64 },
  },
  publicLogo: {
    cursor: "pointer",
    background: "linear-gradient(135deg, #6366f1, #8b5cf6)",
    WebkitBackgroundClip: "text",
    WebkitTextFillColor: "transparent",
    letterSpacing: -0.5,
    transition: "opacity 0.2s ease",
    "&:hover": {
      opacity: 0.8,
    },
  },
  publicNavStack: {
    display: { xs: "none", md: "flex" },
  },
  publicNavButton: {
    fontWeight: 500,
    textTransform: "none",
    color: "text.secondary",
    borderRadius: 2,
    px: 2,
    transition: "all 0.2s ease",
    "&:hover": {
      color: "#4F46E5",
      bgcolor: "rgba(99, 102, 241, 0.04)",
    },
  },
  publicSignInButton: {
    fontWeight: 600,
    textTransform: "none",
    color: "#64748B",
    borderRadius: 2,
    transition: "all 0.2s ease",
    "&:hover": {
      color: "#4F46E5",
    },
  },
  publicGetStartedButton: {
    borderRadius: 2.5,
    textTransform: "none",
    fontWeight: 600,
    background: "linear-gradient(135deg, #6366f1, #8b5cf6)",
    boxShadow: "0 2px 8px rgba(99, 102, 241, 0.3)",
    px: 3,
    transition: "all 0.25s cubic-bezier(0.4, 0, 0.2, 1)",
    "&:hover": {
      background: "linear-gradient(135deg, #4f46e5, #7c3aed)",
      boxShadow: "0 4px 16px rgba(99, 102, 241, 0.4)",
      transform: "translateY(-1px)",
    },
  },
  publicMain: {
    flexGrow: 1,
  },
};
