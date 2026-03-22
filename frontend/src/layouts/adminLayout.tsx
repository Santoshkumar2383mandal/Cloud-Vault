import { Box, styled, CircularProgress } from "@mui/material";
import { Outlet, useLoaderData } from "react-router-dom";
import { AdminHeader } from "@/components/admin/AdminHeader";
import { AdminSidebar } from "@/components/admin/AdminSidebar";
import { useDispatch, useSelector } from "react-redux";
import type { RootState } from "@/store";
import type { User } from "@/types/auth";
import { setAuth } from "@/store/authSlice";
import { useEffect, Suspense } from "react";

const LayoutRoot = styled(Box)(({ theme }) => ({
  display: "flex",
  height: "100vh",
  overflow: "hidden",
  backgroundColor: theme.palette.background.default,
}));

const MainContent = styled("main")(({ theme }) => ({
  flexGrow: 1,
  height: "100vh",
  paddingTop: "64px",
  paddingLeft: theme.spacing(4),
  paddingRight: theme.spacing(4),
  display: "flex",
  flexDirection: "column",
  overflow: "hidden",
  animation: "fadeIn 0.4s ease-out",
  [theme.breakpoints.down("sm")]: {
    paddingTop: "56px",
    paddingLeft: theme.spacing(2),
    paddingRight: theme.spacing(2),
  },
}));

const AdminLayout = () => {
  const dispatch = useDispatch();
  const user = useSelector((state: RootState) => state.auth.user);
  const loaderUser = useLoaderData() as User | null;

  useEffect(() => {
    if (loaderUser && (!user || user.role !== loaderUser.role)) {
      dispatch(setAuth({ user: loaderUser }));
    }
  }, [loaderUser, user, dispatch]);

  return (
    <LayoutRoot>
      <AdminHeader />
      <AdminSidebar />
      <MainContent>
        <Suspense
          fallback={
            <Box sx={{ display: 'flex', flexGrow: 1, justifyContent: 'center', alignItems: 'center' }}>
              <CircularProgress />
            </Box>
          }
        >
          <Outlet />
        </Suspense>
      </MainContent>
    </LayoutRoot>
  );
};

export default AdminLayout;
