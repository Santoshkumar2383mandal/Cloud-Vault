import type { SxProps, Theme } from "@mui/material";

export const miscStyles: Record<string, SxProps<Theme>> = {
  // NotFound / Loading
  wrapper: {
    minHeight: "80vh",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    textAlign: "center",
    animation: "fadeInUp 0.5s ease-out",
  },
  bigNumber: {
    fontSize: { xs: "6rem", md: "8rem" },
    fontWeight: 900,
    background: "linear-gradient(135deg, #6366f1, #8b5cf6)",
    WebkitBackgroundClip: "text",
    WebkitTextFillColor: "transparent",
    lineHeight: 1,
    mb: 2,
  },
  icon: {
    fontSize: 48,
    color: "#94A3B8",
    mb: 2,
  },
  description: {
    color: "text.secondary",
    maxWidth: 380,
    mb: 4,
    lineHeight: 1.6,
  },

  // Loading
  loadingWrapper: {
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
    alignItems: "center",
    minHeight: "100vh",
    gap: 2,
    animation: "fadeIn 0.3s ease-out",
    background:
      "linear-gradient(135deg, #F8FAFC 0%, #EEF2FF 50%, #F1F5F9 100%)",
  },
  spinnerBox: {
    animation: "pulse 2s ease-in-out infinite",
  },

  // Home
  hero: {
    minHeight: "calc(100vh - 80px)",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    textAlign: "center",
    py: 8,
    animation: "fadeInUp 0.6s ease-out",
  },
  heroIconBox: {
    width: 80,
    height: 80,
    background: "linear-gradient(135deg, #6366f1, #8b5cf6)",
    borderRadius: 4,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    mb: 4,
    boxShadow: "0 8px 24px rgba(99, 102, 241, 0.3)",
    animation: "scaleIn 0.5s ease-out",
  },
  heroSubtitle: {
    maxWidth: 520,
    mx: "auto",
    mb: 5,
    lineHeight: 1.7,
  },
  ctaButton: {
    px: 4,
    py: 1.5,
    borderRadius: 2.5,
    fontWeight: 700,
    fontSize: "1rem",
    background: "linear-gradient(135deg, #6366f1, #8b5cf6)",
    boxShadow: "0 4px 14px rgba(99, 102, 241, 0.35)",
    transition: "all 0.25s cubic-bezier(0.4, 0, 0.2, 1)",
    "&:hover": {
      background: "linear-gradient(135deg, #4f46e5, #7c3aed)",
      boxShadow: "0 6px 20px rgba(99, 102, 241, 0.45)",
      transform: "translateY(-2px)",
    },
  },
  secondaryButton: {
    px: 4,
    py: 1.5,
    borderRadius: 2.5,
    fontWeight: 600,
    fontSize: "1rem",
    borderColor: "#E2E8F0",
    borderWidth: "1.5px",
    color: "#475569",
    transition: "all 0.2s ease",
    "&:hover": {
      borderColor: "#CBD5E1",
      bgcolor: "#F8FAFC",
      transform: "translateY(-1px)",
    },
  },

  // Profile
  profileContainer: {
    maxWidth: 1100,
    mx: "auto",
    p: 2,
  },
  profileTitle: {
    letterSpacing: "-0.02em",
    background: "linear-gradient(135deg, #0F172A, #334155)",
    WebkitBackgroundClip: "text",
    WebkitTextFillColor: "transparent",
  },
  profileCard: {
    p: 4,
    borderRadius: 3,
    border: "1px solid #E2E8F0",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    transition: "all 0.3s ease",
    "&:hover": {
      boxShadow: "0 8px 24px rgba(0, 0, 0, 0.06)",
    },
  },
  profileAvatarWrapper: {
    position: "relative",
  },
  profileAvatar: {
    width: 100,
    height: 100,
    fontSize: "2.5rem",
    fontWeight: 700,
    background: "linear-gradient(135deg, #6366f1, #8b5cf6)",
  },
  profileUploadBtn: {
    position: "absolute",
    bottom: 0,
    right: 0,
    bgcolor: "white",
    border: "2px solid #E2E8F0",
    boxShadow: "0 2px 8px rgba(0,0,0,0.08)",
    transition: "all 0.2s ease",
    "&:hover": { bgcolor: "#F8FAFC", borderColor: "#CBD5E1" },
  },
  profileFormCard: {
    p: 4,
    borderRadius: 3,
    border: "1px solid #E2E8F0",
    transition: "all 0.3s ease",
    "&:hover": {
      boxShadow: "0 4px 16px rgba(0, 0, 0, 0.04)",
    },
  },
  profileSaveBtn: {
    borderRadius: 2.5,
    fontWeight: 600,
    px: 3,
    minWidth: 160,
    transition: "all 0.2s ease",
  },
};
