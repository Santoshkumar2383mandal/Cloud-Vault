import { Box, Card, Typography, Divider, Avatar, CircularProgress, Alert, Pagination } from "@mui/material";
import { styled } from "@mui/material/styles";
import { Description as FileIcon, Image as ImageIcon } from "@mui/icons-material";
import { useGetRecentSharesQuery, useGetActivityFeedQuery } from "../../services/adminApi";
import { useGetDashboardQuery } from "../../services/dashboardApi";
import { formatDistanceToNow } from "date-fns";
import { useState } from "react";
import { useNavigate } from "react-router-dom";

// --- Styled Components ---

const Container = styled(Box)({
    display: "flex",
    flexDirection: "column",
    gap: 16,
    flex: 1,
    minHeight: 0,
});

const SectionCard = styled(Card, {
    shouldForwardProp: (prop) => prop !== 'flexBasis' && prop !== 'animationDelay'
})<{ flexBasis?: string | number, animationDelay?: string }>(({ theme, flexBasis, animationDelay }) => ({
    padding: theme.spacing(2),
    borderRadius: 20,
    border: `1px solid ${theme.palette.divider}`,
    flex: flexBasis || "0 0 auto",
    minHeight: flexBasis ? 0 : 'auto',
    overflow: flexBasis ? "auto" : "visible",
    animation: `fadeInUp 0.5s ease-out ${animationDelay || '0s'} both`,
}));

const ListContainer = styled(Box)(({ theme }) => ({
    display: "flex",
    flexDirection: "column",
    gap: theme.spacing(1.5),
}));

const QuickAccessRow = styled(Box)({
    display: "flex",
    alignItems: "center",
    gap: 12,
    cursor: "pointer",
    transition: "opacity 0.2s",
    "&:hover": { opacity: 0.8 },
});

const SharedRow = styled(Box, {
    shouldForwardProp: (prop) => prop !== 'isLast'
})<{ isLast: boolean }>(({ theme, isLast }) => ({
    display: "flex",
    alignItems: "flex-start",
    gap: theme.spacing(1.5),
    paddingBottom: isLast ? 0 : theme.spacing(1.5),
    borderBottom: isLast ? "none" : `1px solid ${theme.palette.divider}`,
}));

const SharedIconBox = styled(Box)(({ theme }) => ({
    background: "linear-gradient(135deg, #6366f1, #818cf8)",
    color: "white",
    padding: theme.spacing(0.75),
    borderRadius: theme.spacing(1.5),
    display: "flex",
    flexShrink: 0,
}));

const ActivityRow = styled(Box)(({ theme }) => ({
    display: "flex",
    gap: theme.spacing(1),
    padding: theme.spacing(0.25),
    borderRadius: theme.spacing(1),
}));

const ActivityAvatar = styled(Avatar, {
    shouldForwardProp: (prop) => prop !== 'isShare'
})<{ isShare: boolean }>(({ isShare }) => ({
    width: 26,
    height: 26,
    background: isShare
        ? "linear-gradient(135deg, #6366f1, #818cf8)"
        : "linear-gradient(135deg, #10b981, #34d399)",
    fontSize: "0.7rem",
    flexShrink: 0,
}));

const CenteredLoading = () => (
    <Box display="flex" justifyContent="center" p={1}>
        <CircularProgress size={20} sx={{ color: "#6366f1" }} />
    </Box>
);

// --- Main Component ---

export function AdminRecentActivity() {
    const [sharesPage, setSharesPage] = useState(1);
    const [activityPage, setActivityPage] = useState(1);

    const { data: sharesRes, isLoading: isSharesLoading, error: sharesError } = useGetRecentSharesQuery({ page: sharesPage, limit: 3 });
    const { data: activityRes, isLoading: isActivityLoading, error: activityError } = useGetActivityFeedQuery({ page: activityPage, limit: 5 });
    const { data: dashboardRes, isLoading: isDashboardLoading } = useGetDashboardQuery();

    const sharesData = sharesRes?.data;
    const shares = sharesData?.items || [];
    const activityData = activityRes?.data;
    const activities = activityData?.items || [];
    const dashboardData = dashboardRes?.data;

    const navigate = useNavigate();

    const getFileIcon = (type: string) => {
        if (type === "FILE") return <FileIcon sx={{ fontSize: 16 }} />;
        return <ImageIcon sx={{ fontSize: 16 }} />;
    };

    const handleNavigateToItem = (item: { id: string; type: "FILE" | "FOLDER"; parentId: string | null }) => {
        if (item.type === "FOLDER") {
            navigate(`/drive/${item.id}`);
        } else {
            if (item.parentId) {
                navigate(`/drive/${item.parentId}`, { state: { selectedNodeId: item.id } });
            } else {
                navigate(`/drive`, { state: { selectedNodeId: item.id } });
            }
        }
    };

    return (
        <Container>
            {/* Quick Starred & Recent */}
            <SectionCard>
                <Typography variant="subtitle2" fontWeight={700} mb={1.5} fontSize="0.85rem">
                    Your Quick Access
                </Typography>
                {isDashboardLoading ? (
                    <CenteredLoading />
                ) : (
                    <ListContainer>
                        {dashboardData?.starred?.slice(0, 3).map((item) => (
                            <QuickAccessRow key={item.id} onClick={() => handleNavigateToItem(item)}>
                                <Box sx={{ color: "#F59E0B" }}>
                                    <FileIcon sx={{ fontSize: 18, transform: item.type === "FOLDER" ? "rotate(90deg)" : "none" }} />
                                </Box>
                                <Typography variant="caption" fontWeight={600} noWrap sx={{ flex: 1 }}>{item.name}</Typography>
                            </QuickAccessRow>
                        ))}
                        {(!dashboardData?.starred?.length && !dashboardData?.recentFiles?.length) && (
                            <Typography variant="caption" color="text.secondary">No recent or starred items.</Typography>
                        )}
                        {dashboardData?.recentFiles?.slice(0, 3).map((item) => (
                            <QuickAccessRow key={item.id} onClick={() => handleNavigateToItem(item)}>
                                <Box sx={{ color: "#6366f1" }}>
                                    <FileIcon sx={{ fontSize: 18 }} />
                                </Box>
                                <Typography variant="caption" fontWeight={600} noWrap sx={{ flex: 1 }}>{item.name}</Typography>
                            </QuickAccessRow>
                        ))}
                    </ListContainer>
                )}
            </SectionCard>

            {/* Shared Files Card */}
            <SectionCard flexBasis={1} animationDelay="0.1s">
                <Typography variant="subtitle2" fontWeight={700} mb={1.5} fontSize="0.85rem">
                    Shared Files
                </Typography>
                {isSharesLoading ? (
                    <CenteredLoading />
                ) : sharesError ? (
                    <Alert severity="error" sx={{ py: 0 }}>Failed to load shares.</Alert>
                ) : shares.length === 0 ? (
                    <Typography variant="caption" color="text.secondary">No recent files shared.</Typography>
                ) : (
                    <ListContainer>
                        {shares.map((share, idx) => (
                            <SharedRow key={share.id} isLast={idx === shares.length - 1}>
                                <SharedIconBox>
                                    {getFileIcon(share.node.type)}
                                </SharedIconBox>
                                <Box sx={{ minWidth: 0 }}>
                                    <Typography
                                        variant="caption"
                                        fontWeight={600}
                                        display="block"
                                        sx={{ whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}
                                    >
                                        {share.node.name}
                                    </Typography>
                                    <Typography variant="caption" color="text.secondary" display="block" sx={{ fontSize: "0.7rem" }}>
                                        {share.sharedByUser.fullName} → {share.sharedWithUser.fullName}
                                    </Typography>
                                </Box>
                            </SharedRow>
                        ))}
                        {sharesData && sharesData.totalPages > 1 && (
                            <Box sx={{ display: "flex", justifyContent: "center", mt: 0.5 }}>
                                <Pagination
                                    count={sharesData.totalPages}
                                    page={sharesPage}
                                    onChange={(_, page) => setSharesPage(page)}
                                    shape="rounded"
                                    color="primary"
                                    size="small"
                                    siblingCount={0}
                                />
                            </Box>
                        )}
                    </ListContainer>
                )}
            </SectionCard>

            {/* Activity Feed Card */}
            <SectionCard flexBasis="1 1 0" animationDelay="0.2s">
                <Typography variant="subtitle2" fontWeight={700} mb={1} fontSize="0.85rem">
                    Activity Feed
                </Typography>
                <Divider sx={{ mb: 1.5 }} />
                {isActivityLoading ? (
                    <CenteredLoading />
                ) : activityError ? (
                    <Alert severity="error" sx={{ py: 0 }}>Failed to load activity.</Alert>
                ) : activities.length === 0 ? (
                    <Typography variant="caption" color="text.secondary">No recent activity.</Typography>
                ) : (
                    <ListContainer>
                        {activities.map((act) => (
                            <ActivityRow key={act.id}>
                                <ActivityAvatar isShare={act.type === "SHARE_CREATED"}>
                                    {act.actor.charAt(0).toUpperCase()}
                                </ActivityAvatar>
                                <Box sx={{ minWidth: 0 }}>
                                    <Typography variant="caption" sx={{ wordBreak: "break-word", lineHeight: 1.4, display: "block" }}>
                                        <b>{act.actor}</b>{" "}
                                        {act.type === "SHARE_CREATED" ? "shared" : "created"}{" "}
                                        <Typography component="span" color="primary" variant="caption" sx={{ fontWeight: 500 }}>
                                            &quot;{act.target}&quot;
                                        </Typography>
                                        {act.type === "SHARE_CREATED" && act.targetUser && ` with ${act.targetUser}`}
                                    </Typography>
                                    <Typography variant="caption" color="text.secondary" sx={{ fontSize: "0.65rem" }}>
                                        {formatDistanceToNow(new Date(act.timestamp), { addSuffix: true })}
                                    </Typography>
                                </Box>
                            </ActivityRow>
                        ))}
                        {activityData && activityData.totalPages > 1 && (
                            <Box sx={{ display: "flex", justifyContent: "center", mt: 0.5 }}>
                                <Pagination
                                    count={activityData.totalPages}
                                    page={activityPage}
                                    onChange={(_, page) => setActivityPage(page)}
                                    shape="rounded"
                                    color="primary"
                                    size="small"
                                    siblingCount={0}
                                />
                            </Box>
                        )}
                    </ListContainer>
                )}
            </SectionCard>
        </Container>
    );
}
