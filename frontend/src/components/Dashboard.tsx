import {
  Box,
  Typography,
  Paper,
  Stack,
  Button,
  CircularProgress,
  Alert,
  Grid,
} from "@mui/material";
import { styled } from "@mui/material/styles";
import {
  FolderOutlined,
  SearchOutlined,
  CloudUploadOutlined,
  DescriptionOutlined,
  StarRounded,
  HistoryRounded,
} from "@mui/icons-material";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import type { RootState } from "@/store";
import { useGetDashboardQuery } from "@/services/dashboardApi";
import { getApiErrorMessage } from "@/utils/getApiErrorMessage";
import { formatDistanceToNow } from "date-fns";
import type { DashboardRecentFile, DashboardStarredItem, NodeType } from "@/types/dashboard";
import type { NavigateFunction } from "react-router-dom";

const quickActions = [
  {
    label: "My Drive",
    description: "Browse and manage your files",
    icon: <FolderOutlined />,
    path: "/drive",
    gradient: "linear-gradient(135deg, #6366f1, #818cf8)",
  },
  {
    label: "Search",
    description: "Find files and folders quickly",
    icon: <SearchOutlined />,
    path: "/search",
    gradient: "linear-gradient(135deg, #8B5CF6, #A78BFA)",
  },
  {
    label: "Upload",
    description: "Upload new files to your drive",
    icon: <CloudUploadOutlined />,
    path: "/drive",
    gradient: "linear-gradient(135deg, #10B981, #34D399)",
  },
];

// ---------------- Styled Components ----------------

const DashboardContainer = styled(Box)(({ theme }) => ({
  animation: "fadeInUp 0.5s ease-out",
  paddingBottom: theme.spacing(6),
  paddingTop: theme.spacing(2),
  height: "100%",
  overflowY: "auto",
  scrollBehavior: "smooth",
  "&::-webkit-scrollbar": {
    width: "6px",
  },
  "&::-webkit-scrollbar-thumb": {
    backgroundColor: "rgba(0,0,0,0.1)",
    borderRadius: "4px",
  },
  "&::-webkit-scrollbar-track": {
    backgroundColor: "transparent",
  },
}));

const ActionPaper = styled(Paper)(({ theme }) => ({
  flex: "1 1 calc(50% - 10px)",
  minWidth: "calc(50% - 10px)",
  padding: theme.spacing(3),
  borderRadius: 24,
  border: "1px solid #E2E8F0",
  cursor: "pointer",
  transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
  "&:hover": {
    transform: "translateY(-4px)",
    boxShadow: "0 8px 24px rgba(0, 0, 0, 0.06)",
    borderColor: "transparent",
  },
  [theme.breakpoints.up("md")]: {
    flex: "1 1 calc(25% - 15px)",
    minWidth: 200,
  },
}));

const ActionIconWrapper = styled(Box, {
  shouldForwardProp: (prop) => prop !== "gradient",
})<{ gradient: string }>(({ gradient }) => ({
  width: 48,
  height: 48,
  background: gradient,
  borderRadius: 20,
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  color: "#fff",
  marginBottom: 16,
}));

const EmptyStateWrapper = styled(Paper)(({ theme }) => ({
  padding: theme.spacing(4),
  borderRadius: 24,
  border: "1px dashed #CBD5E1",
  backgroundColor: "#F8FAFC",
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  textAlign: "center",
}));

const CardWrapper = styled(Paper)(({ theme }) => ({
  padding: theme.spacing(2.5),
  borderRadius: 32,
  border: "1px solid rgba(226, 232, 240, 0.8)",
  background: "linear-gradient(145deg, #ffffff, #f8fafc)",
  cursor: "pointer",
  display: "flex",
  alignItems: "center",
  gap: theme.spacing(2.5),
  transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
  "&:hover": {
    borderColor: "transparent",
    transform: "translateY(-4px)",
    boxShadow:
      "0 12px 24px -4px rgba(99, 102, 241, 0.12), 0 8px 16px -6px rgba(0, 0, 0, 0.04)",
  },
}));

const CardIconContainer = styled(Box)(() => ({
  padding: 12,
  borderRadius: 24,
  background:
    "linear-gradient(135deg, rgba(255,255,255,0.9), rgba(248,250,252,0.9))",
  boxShadow: "0 4px 10px rgba(0,0,0,0.03)",
  border: "1px solid rgba(226, 232, 240, 0.6)",
}));

const RecentRowWrapper = styled(Paper)(({ theme }) => ({
  padding: theme.spacing(2),
  borderRadius: 24,
  border: "1px solid transparent",
  backgroundColor: "#ffffff",
  cursor: "pointer",
  display: "flex",
  alignItems: "center",
  gap: theme.spacing(2.5),
  transition: "all 0.25s ease",
  "&:hover": {
    backgroundColor: "#f8fafc",
    transform: "translateX(6px)",
    boxShadow: "0 8px 20px rgba(0, 0, 0, 0.04)",
    borderColor: "rgba(99, 102, 241, 0.1)",
  },
}));

const RecentIconContainer = styled(Box)(() => ({
  padding: 10,
  borderRadius: 20,
  background:
    "linear-gradient(135deg, rgba(99, 102, 241, 0.1), rgba(99, 102, 241, 0.05))",
  color: "#6366f1",
}));

// ---------------- Helpers ----------------

const getAppIcon = (type: "FILE" | "FOLDER") => {
  return type === "FOLDER" ? (
    <FolderOutlined sx={{ color: "#F59E0B" }} />
  ) : (
    <DescriptionOutlined sx={{ color: "#6366f1" }} />
  );
};

const getActionText = (type: "OPENED" | "UPLOADED" | "MODIFIED") => {
  switch (type) {
    case "OPENED":
      return "You opened";
    case "UPLOADED":
      return "You uploaded";
    case "MODIFIED":
      return "You modified";
    default:
      return "You accessed";
  }
};

// ---------------- Sub Components ----------------

function DashboardEmptyState({
  title,
  description,
  icon,
}: {
  title: string;
  description: string;
  icon: React.ReactNode;
}) {
  return (
    <EmptyStateWrapper elevation={0}>
      <Box sx={{ mb: 2 }}>{icon}</Box>
      <Typography variant="subtitle1" fontWeight={600} color="#475569">
        {title}
      </Typography>
      <Typography variant="body2" color="#94A3B8" sx={{ mt: 0.5 }}>
        {description}
      </Typography>
    </EmptyStateWrapper>
  );
}

function DashboardCard({
  icon,
  title,
  subtitle,
  onClick,
}: {
  icon: React.ReactNode;
  title: string;
  subtitle: string;
  onClick: () => void;
}) {
  return (
    <CardWrapper elevation={0} onClick={onClick}>
      <CardIconContainer>{icon}</CardIconContainer>
      <Box sx={{ overflow: "hidden" }}>
        <Typography variant="subtitle1" fontWeight={700} color="#1e293b" noWrap>
          {title}
        </Typography>
        <Typography
          variant="caption"
          color="#64748b"
          noWrap
          sx={{ display: "block", mt: 0.2, fontWeight: 500 }}
        >
          {subtitle}
        </Typography>
      </Box>
    </CardWrapper>
  );
}

function RecentFileRow({
  file,
  onClick,
}: {
  file: DashboardRecentFile;
  onClick: () => void;
}) {
  return (
    <RecentRowWrapper elevation={0} onClick={onClick}>
      <RecentIconContainer>
        <DescriptionOutlined fontSize="small" />
      </RecentIconContainer>
      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Typography variant="subtitle2" fontWeight={700} color="#1e293b" noWrap>
          {file.name}
        </Typography>
        <Typography
          variant="body2"
          color="#64748b"
          noWrap
          sx={{ mt: 0.2, fontWeight: 500 }}
        >
          {getActionText(file.activityType)}{" "}
          {formatDistanceToNow(new Date(file.lastAccessedAt), {
            addSuffix: true,
          })}
        </Typography>
      </Box>
    </RecentRowWrapper>
  );
}

function StarredContent({
  starred,
  onNavigateToItem,
}: {
  starred: DashboardStarredItem[];
  onNavigateToItem: (item: { id: string; type: NodeType; parentId: string | null }) => void;
}) {
  if (!starred || starred.length === 0) {
    return (
      <DashboardEmptyState
        title="No starred items"
        description="Star files and folders to keep them handy here."
        icon={<StarRounded sx={{ fontSize: 40, color: "#CBD5E1" }} />}
      />
    );
  }

  return (
    <Box
      sx={{
        display: "grid",
        gridTemplateColumns: { xs: "1fr", sm: "repeat(2, 1fr)" },
        gap: 2,
      }}
    >
      {starred.map((item) => (
        <Box key={item.id} sx={{ minWidth: 0 }}>
          <DashboardCard
            icon={getAppIcon(item.type)}
            title={item.name}
            subtitle={`Starred ${formatDistanceToNow(new Date(item.starredAt), { addSuffix: true })}`}
            onClick={() => onNavigateToItem(item)}
          />
        </Box>
      ))}
    </Box>
  );
}

function RecentFilesContent({
  recentFiles,
  onNavigateToItem,
}: {
  recentFiles: DashboardRecentFile[];
  onNavigateToItem: (item: { id: string; type: NodeType; parentId: string | null }) => void;
}) {
  if (!recentFiles || recentFiles.length === 0) {
    return (
      <DashboardEmptyState
        title="No recent activity"
        description="Files you open, upload, or rename will appear here."
        icon={<HistoryRounded sx={{ fontSize: 40, color: "#CBD5E1" }} />}
      />
    );
  }

  return (
    <Stack spacing={1.5} sx={{ minWidth: 0 }}>
      {recentFiles.map((file) => (
        <RecentFileRow
          key={file.id}
          file={file}
          onClick={() => onNavigateToItem(file)}
        />
      ))}
    </Stack>
  );
}

function StarredSection({
  starred,
  onNavigateToItem,
  onViewAll,
}: {
  starred: DashboardStarredItem[];
  onNavigateToItem: (item: { id: string; type: NodeType; parentId: string | null }) => void;
  onViewAll: () => void;
}) {
  return (
    <Grid
      size={{ xs: 12, md: 6 }}
      sx={{ minWidth: 0, animation: "fadeIn 0.6s ease-out 0.2s both" }}
    >
      <Stack
        direction="row"
        alignItems="center"
        justifyContent="space-between"
        sx={{ mb: 2 }}
      >
        <Stack
          direction="row"
          alignItems="center"
          spacing={1}
          sx={{ minWidth: 0 }}
        >
          <StarRounded sx={{ color: "#F59E0B", flexShrink: 0 }} />
          <Typography
            variant="h6"
            fontWeight={700}
            sx={{ color: "#1E293B" }}
            noWrap
          >
            Starred
          </Typography>
        </Stack>
        {starred.length > 0 && (
          <Button
            size="small"
            sx={{ textTransform: "none", fontWeight: 600, flexShrink: 0 }}
            onClick={onViewAll}
          >
            View all
          </Button>
        )}
      </Stack>
      <StarredContent starred={starred} onNavigateToItem={onNavigateToItem} />
    </Grid>
  );
}

function RecentFilesSection({
  recentFiles,
  onNavigateToItem,
  onViewAll,
}: {
  recentFiles: DashboardRecentFile[];
  onNavigateToItem: (item: { id: string; type: NodeType; parentId: string | null }) => void;
  onViewAll: () => void;
}) {
  return (
    <Grid
      size={{ xs: 12, md: 6 }}
      sx={{ minWidth: 0, animation: "fadeIn 0.6s ease-out 0.3s both" }}
    >
      <Stack
        direction="row"
        alignItems="center"
        justifyContent="space-between"
        sx={{ mb: 2 }}
      >
        <Stack
          direction="row"
          alignItems="center"
          spacing={1}
          sx={{ minWidth: 0 }}
        >
          <HistoryRounded sx={{ color: "#6366f1", flexShrink: 0 }} />
          <Typography
            variant="h6"
            fontWeight={700}
            sx={{ color: "#1E293B" }}
            noWrap
          >
            Recent Files
          </Typography>
        </Stack>
        {recentFiles.length > 0 && (
          <Button
            size="small"
            sx={{ textTransform: "none", fontWeight: 600, flexShrink: 0 }}
            onClick={onViewAll}
          >
            View all
          </Button>
        )}
      </Stack>
      <RecentFilesContent
        recentFiles={recentFiles}
        onNavigateToItem={onNavigateToItem}
      />
    </Grid>
  );
}

function QuickActionsSection({ navigate }: { navigate: NavigateFunction }) {
  return (
    <>
      <Typography
        variant="h6"
        fontWeight={600}
        sx={{ mb: 2, color: "#475569" }}
      >
        Quick Actions
      </Typography>

      <Stack
        direction={{ xs: "column", sm: "row" }}
        spacing={2.5}
        sx={{ flexWrap: "wrap", mb: 5 }}
      >
        {quickActions.map((action, index) => (
          <ActionPaper
            key={action.label}
            elevation={0}
            onClick={() => navigate(action.path)}
            sx={{ animation: `fadeInUp 0.5s ease-out ${index * 0.08}s both` }}
          >
            <ActionIconWrapper gradient={action.gradient}>
              {action.icon}
            </ActionIconWrapper>
            <Typography variant="subtitle1" fontWeight={700} sx={{ mb: 0.5 }}>
              {action.label}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {action.description}
            </Typography>
          </ActionPaper>
        ))}
      </Stack>
    </>
  );
}

// ---------------- Main Component ----------------

export default function Dashboard() {
  const navigate = useNavigate();
  const user = useSelector((state: RootState) => state.auth.user);

  const { data, isLoading, error } = useGetDashboardQuery();

  const handleNavigateToItem = (item: {
    id: string;
    type: "FILE" | "FOLDER";
    parentId: string | null;
  }) => {
    const basePath =
      item.type === "FOLDER"
        ? `/drive/${item.id}`
        : item.parentId
          ? `/drive/${item.parentId}`
          : `/drive`;
    const path = user?.role === "ADMIN" ? `/admin${basePath}` : basePath;
    navigate(
      path,
      item.type === "FILE" ? { state: { selectedNodeId: item.id } } : undefined,
    );
  };

  const getPath = (base: string) =>
    user?.role === "ADMIN" ? `/admin${base}` : base;

  if (isLoading) {
    return (
      <Box
        sx={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          minHeight: 400,
        }}
      >
        <CircularProgress sx={{ color: "#6366f1" }} />
      </Box>
    );
  }

  if (error) {
    const errorMessage = getApiErrorMessage(
      error,
      "Failed to load dashboard data",
    );
    return (
      <DashboardContainer>
        <Alert severity="error" sx={{ mb: 4, borderRadius: 2 }}>
          {errorMessage}
        </Alert>
      </DashboardContainer>
    );
  }

  const dashboardData = data?.data;

  return (
    <DashboardContainer>
      <Box sx={{ mb: 4 }}>
        <Typography
          variant="h3"
          fontWeight={800}
          sx={{ letterSpacing: "-0.02em", mb: 1 }}
        >
          Welcome back{user?.email ? `, ${user.email.split("@")[0]}` : ""} 👋
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Here&apos;s a quick overview of your CloudVault workspace.
        </Typography>
      </Box>

      {user?.role !== "ADMIN" && <QuickActionsSection navigate={navigate} />}

      {dashboardData && (
        <Grid container spacing={4}>
          <StarredSection
            starred={dashboardData.starred}
            onNavigateToItem={handleNavigateToItem}
            onViewAll={() => navigate(getPath("/starred"))}
          />
          <RecentFilesSection
            recentFiles={dashboardData.recentFiles}
            onNavigateToItem={handleNavigateToItem}
            onViewAll={() => navigate(getPath("/recent"))}
          />
        </Grid>
      )}
    </DashboardContainer>
  );
}
