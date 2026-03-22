import { Outlet, useNavigate, useLoaderData } from "react-router-dom";
import {
  AppBar,
  Box,
  Toolbar,
  Typography,
  Button,
  Menu,
  MenuItem,
  Avatar,
  Container,
  CircularProgress,
} from "@mui/material";
import {
  Home as DashboardIcon,
  AccountCircle as ProfileIcon,
  Logout as LogoutIcon,
  KeyboardArrowDown,
  CloudQueue as DriveIcon,
  Search as SearchIcon,
  PeopleAltOutlined as SharedIcon,
  DeleteOutline as DeleteIcon,
  StarBorderOutlined as StarIcon,
  AccessTime as RecentIcon,
} from "@mui/icons-material";
import { Suspense, useState, useEffect } from "react";
import { logout, setAuth } from "@/store/authSlice";
import { type RootState } from "@/store";
import { useDispatch, useSelector } from "react-redux";
import type { User } from "@/types/auth";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import CheckIcon from "@mui/icons-material/Check";
import { layoutStyles as styles } from "@/styles/layout.styles";

const AuthLayout = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const user = useSelector((state: RootState) => state.auth.user);

  // The authLoader returns the fresh user profile. We sync it to Redux
  // so that UserProtectedRoute and AdminProtectedRoute have the correct role.
  const loaderUser = useLoaderData() as User | null;

  useEffect(() => {
    if (loaderUser && (!user || user.role !== loaderUser.role)) {
      dispatch(setAuth({ user: loaderUser }));
    }
  }, [loaderUser, user, dispatch]);

  const navItems = [
    {
      label: "Dashboard",
      icon: <DashboardIcon fontSize="small" />,
      path: "/dashboard",
    },
    { label: "My Drive", icon: <DriveIcon fontSize="small" />, path: "/drive" },
    {
      label: "Shared",
      icon: <SharedIcon fontSize="small" />,
      path: "/shared-with-me",
    },
    { label: "Recent", icon: <RecentIcon fontSize="small" />, path: "/recent" },
    { label: "Starred", icon: <StarIcon fontSize="small" />, path: "/starred" },
    { label: "Search", icon: <SearchIcon fontSize="small" />, path: "/search" },
    { label: "Trash", icon: <DeleteIcon fontSize="small" />, path: "/trash" },
    {
      label: "Profile",
      icon: <ProfileIcon fontSize="small" />,
      path: "/profile/user",
    },
  ];

  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);

  const handleLogout = () => {
    dispatch(logout());
    navigate("/login");
    setAnchorEl(null);
  };

  const [copied, setCopied] = useState(false);
  const handleCopyId = () => {
    if (user?.id) {
      navigator.clipboard.writeText(user.id);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <Box sx={styles.root}>
      <AppBar position="sticky" elevation={0} sx={styles.appBar}>
        <Container maxWidth="xl">
          <Toolbar disableGutters sx={styles.toolbar}>
            <Typography
              variant="h6"
              fontWeight={800}
              sx={styles.logo}
              onClick={() => navigate("/dashboard")}
            >
              ☁ CloudVault
            </Typography>

            <Box sx={styles.navLinks}>
              {navItems.map((item) => (
                <Button
                  key={item.path}
                  startIcon={item.icon}
                  onClick={() => navigate(item.path)}
                >
                  {item.label}
                </Button>
              ))}
            </Box>

            <Button
              onClick={(e) => setAnchorEl(e.currentTarget)}
              endIcon={<KeyboardArrowDown />}
              sx={styles.userButton}
            >
              <Avatar sx={styles.avatar}>
                {user?.email?.[0]?.toUpperCase() || "U"}
              </Avatar>
              <Box sx={styles.userInfo}>
                <Typography variant="body2" fontWeight={600}>
                  {user?.email?.split("@")[0] || "User"}
                </Typography>
              </Box>
            </Button>

            <Menu
              anchorEl={anchorEl}
              open={Boolean(anchorEl)}
              onClose={() => setAnchorEl(null)}
              transformOrigin={{ horizontal: "right", vertical: "top" }}
              anchorOrigin={{ horizontal: "right", vertical: "bottom" }}
              sx={styles.menu}
            >
              <Box sx={styles.menuHeader}>
                <Typography
                  variant="caption"
                  color="text.secondary"
                  display="block"
                  gutterBottom
                >
                  Signed in as
                </Typography>
                <Typography variant="body2" fontWeight={600} noWrap>
                  {user?.email}
                </Typography>
                <Box sx={styles.userIdBox}>
                  <Box sx={{ overflow: "hidden" }}>
                    <Typography
                      variant="caption"
                      color="text.secondary"
                      display="block"
                      sx={{
                        fontSize: "0.65rem",
                        textTransform: "uppercase",
                        letterSpacing: 0.5,
                      }}
                    >
                      User ID
                    </Typography>
                    <Typography
                      variant="caption"
                      sx={{ fontFamily: "monospace", fontWeight: 600 }}
                    >
                      {user?.id ? `${user.id.substring(0, 10)}...` : "Unknown"}
                    </Typography>
                  </Box>
                  <Button
                    size="small"
                    onClick={handleCopyId}
                    sx={{
                      minWidth: "auto",
                      p: 0.5,
                      color: copied ? "success.main" : "text.secondary",
                      transition: "all 0.2s ease",
                    }}
                  >
                    {copied ? (
                      <CheckIcon sx={{ fontSize: 16 }} />
                    ) : (
                      <ContentCopyIcon sx={{ fontSize: 16 }} />
                    )}
                  </Button>
                </Box>
              </Box>

              <MenuItem onClick={handleLogout} sx={styles.logoutItem}>
                <LogoutIcon fontSize="small" sx={{ mr: 1.5 }} />
                Logout
              </MenuItem>
            </Menu>
          </Toolbar>
        </Container>
      </AppBar>

      <Box component="main" sx={styles.main}>
        <Container maxWidth="xl" sx={styles.container}>
          <Suspense
            fallback={
              <Box sx={styles.loading}>
                <CircularProgress />
              </Box>
            }
          >
            <Outlet />
          </Suspense>
        </Container>
      </Box>
    </Box>
  );
};

export default AuthLayout;
