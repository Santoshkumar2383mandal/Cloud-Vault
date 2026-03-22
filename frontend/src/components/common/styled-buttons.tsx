import { styled } from "@mui/material/styles";
import Button from "@mui/material/Button";

/**
 * Primary action button with the brand indigo-to-violet gradient.
 * Replaces repeated: background: "linear-gradient(135deg, #6366f1, #8b5cf6)"
 */
export const GradientButton = styled(Button)(({ theme }) => ({
    background: `linear-gradient(135deg, ${theme.palette.primary.main}, ${theme.palette.secondary.main})`,
    color: theme.palette.primary.contrastText,
    "&:hover": {
        background: `linear-gradient(135deg, ${theme.palette.primary.dark}, ${theme.palette.secondary.dark})`,
        boxShadow: "0 4px 14px rgba(99, 102, 241, 0.3)",
    },
}));

/**
 * Toolbar outlined action button — used in DriveToolbar and AdminExplorerToolbar.
 * Replaces the repeated disabledButtonSx constant pattern.
 */
export const ToolbarButton = styled(Button)(({ theme }) => ({
    color: theme.palette.text.secondary,
    borderColor: theme.palette.divider,
    fontSize: "0.8125rem",
    paddingBlock: "0.375rem",
    paddingInline: "0.75rem",
    "&.Mui-disabled": {
        opacity: 0.45,
        color: theme.palette.text.disabled,
        borderColor: theme.palette.divider,
    },
    "&:hover": {
        borderColor: "#CBD5E1",
        backgroundColor: theme.palette.action.hover,
    },
}));
