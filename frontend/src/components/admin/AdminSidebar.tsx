import {
    Box,
    Drawer,
    List,
    ListItem,
    ListItemButton,
    ListItemIcon,
    ListItemText,
    Typography,
    styled,
} from "@mui/material";
import {
    Folder as FolderIcon,
    DeleteOutline as DeleteIcon,
    Dashboard as DashboardIcon,
    StarBorderOutlined as StarIcon,
    PeopleAltOutlined,
} from "@mui/icons-material";
import { useLocation, useNavigate } from "react-router-dom";

const DRAWER_WIDTH = 260;

// --- Styled Components ---

const StyledDrawer = styled(Drawer)(() => ({
    width: DRAWER_WIDTH,
    flexShrink: 0,
    "& .MuiDrawer-paper": {
        width: DRAWER_WIDTH,
        boxSizing: "border-box",
        backgroundColor: "#FFFFFF",
        borderRight: "1px solid #E2E8F0",
        paddingTop: "80px",
    },
}));

const NavHeader = styled(Typography)(({ theme }) => ({
    paddingLeft: theme.spacing(1.5),
    paddingRight: theme.spacing(1.5),
    fontSize: "0.7rem",
    fontWeight: 600,
    letterSpacing: "0.05em",
    textTransform: "uppercase",
    color: theme.palette.text.secondary,
}));

const NavItemButton = styled(ListItemButton, {
    shouldForwardProp: (prop) => prop !== "isActive",
})<{ isActive: boolean }>(({ theme, isActive }) => ({
    borderRadius: theme.spacing(1),
    paddingTop: theme.spacing(1),
    paddingBottom: theme.spacing(1),
    paddingLeft: theme.spacing(1.5),
    paddingRight: theme.spacing(1.5),
    transition: "all 0.2s cubic-bezier(0.4, 0, 0.2, 1)",
    backgroundColor: isActive ? "rgba(99, 102, 241, 0.08)" : "transparent",
    color: isActive ? "#4F46E5" : "#64748B",
    "&:hover": {
        backgroundColor: isActive ? "rgba(99, 102, 241, 0.12)" : "rgba(99, 102, 241, 0.04)",
        color: "#4F46E5",
        transform: "translateX(2px)",
    },
}));

const ActiveIndicator = styled(Box)(({ theme }) => ({
    width: 4,
    height: 20,
    backgroundColor: "#6366f1",
    borderRadius: theme.spacing(1),
    marginLeft: theme.spacing(1),
}));

export function AdminSidebar() {
    const navigate = useNavigate();
    const location = useLocation();

    const navItems = [
        { label: "Overview", icon: <DashboardIcon />, path: "/admin/overview" },
        { label: "Admin Explorer", icon: <FolderIcon />, path: "/admin/dashboard" },
        { label: "My Files", icon: <FolderIcon />, path: "/admin/drive" },
        { label: "Shared with Me", icon: <PeopleAltOutlined />, path: "/admin/shared-with-me" },
        { label: "Starred", icon: <StarIcon />, path: "/admin/starred" },
        { label: "Recent", icon: <DashboardIcon />, path: "/admin/recent" },
        { label: "Trash", icon: <DeleteIcon />, path: "/admin/trash" },
    ];

    return (
        <StyledDrawer variant="permanent">
            <Box sx={{ px: 2, pt: 1 }}>
                <NavHeader variant="caption">
                    Navigation
                </NavHeader>

                <List sx={{ mt: 1 }}>
                    {navItems.map((item) => {
                        const isActive =
                            location.pathname === item.path ||
                            location.pathname.startsWith(item.path);

                        return (
                            <ListItem key={item.label} disablePadding sx={{ mb: 0.5 }}>
                                <NavItemButton
                                    isActive={isActive}
                                    onClick={() => navigate(item.path)}
                                >
                                    <ListItemIcon sx={{ color: "inherit", minWidth: 36 }}>
                                        {item.icon}
                                    </ListItemIcon>

                                    <ListItemText
                                        primary={item.label}
                                        primaryTypographyProps={{
                                            fontSize: "0.875rem",
                                            fontWeight: isActive ? 600 : 500,
                                        }}
                                    />

                                    {isActive && <ActiveIndicator />}
                                </NavItemButton>
                            </ListItem>
                        );
                    })}
                </List>
            </Box>
        </StyledDrawer>
    );
}