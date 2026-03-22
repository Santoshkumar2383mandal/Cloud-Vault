import { DescriptionOutlined, FolderOutlined, PublicOutlined, ShareOutlined, HistoryOutlined } from "@mui/icons-material";
import {
    IconButton,
    ListItem,
    ListItemIcon,
    ListItemText,
    Stack,
    Tooltip,
    Box,
    Alert,
} from "@mui/material";
import { styled } from "@mui/material/styles";
import { useNavigate } from "react-router-dom";
import { useState } from "react";
import { useSelector } from "react-redux";
import type { StorageNode } from "../../types/storage";
import type { RootState } from "../../store";
import { DeleteNodeButton } from "./DeleteNodeButton";
import { RenameNodeButton } from "./RenameNodeButton";
import { OpenFileButton } from "./OpenFileButton";
import { ShareNodeDialog } from "../sharing/ShareNodeDialog";
import { CreatePublicLinkDialog } from "../public-links/CreatePublicLinkDialog";
import { PermissionGuard } from "./PermissionGuard";
import { StarToggle } from "./StarToggle";
import { useGetStarStatusQuery } from "../../services/starredApi";
import { VersionHistoryDialog } from "../file-versions/VersionHistoryDialog";

// --- Styled Components ---

const StyledListItem = styled(ListItem, {
    shouldForwardProp: (prop) => prop !== 'isFolder'
})<{ isFolder: boolean }>(({ theme, isFolder }) => ({
    cursor: isFolder ? "pointer" : "default",
    borderRadius: theme.spacing(1),
    margin: theme.spacing(0, 0.5),
    transition: "all 0.2s cubic-bezier(0.4, 0, 0.2, 1)",
    borderBottom: `1px solid ${theme.palette.divider}`,
    "&:hover": {
        backgroundColor: "rgba(99, 102, 241, 0.03)",
    },
}));

const IconBox = styled(Box, {
    shouldForwardProp: (prop) => prop !== 'isFolder'
})<{ isFolder: boolean }>(({ theme, isFolder }) => ({
    padding: theme.spacing(0.75),
    borderRadius: theme.spacing(1.5),
    display: "flex",
    backgroundColor: isFolder ? "rgba(245, 158, 11, 0.08)" : "rgba(99, 102, 241, 0.06)",
}));

type DriveNodeRowProps = {
    item: StorageNode;
};

// --- Helpers ---

const getNodeIcon = (isFolder: boolean) => {
    return isFolder ?
        <FolderOutlined sx={{ color: "#F59E0B" }} /> :
        <DescriptionOutlined sx={{ color: "#6366f1" }} />;
};

export function DriveNodeRow({ item }: DriveNodeRowProps) {
    const navigate = useNavigate();
    const [localError, setLocalError] = useState<string | null>(null);
    const [shareDialogOpen, setShareDialogOpen] = useState(false);
    const [publicLinkDialogOpen, setPublicLinkDialogOpen] = useState(false);
    const [versionHistoryOpen, setVersionHistoryOpen] = useState(false);

    const userRole = useSelector((state: RootState) => state.auth.user?.role);
    const isAdmin = userRole === "ADMIN";
    const isOwner = item.accessLevel === "OWNER";
    const isFolder = item.type === "FOLDER";
    const isFile = item.type === "FILE";

    const { data: starData } = useGetStarStatusQuery(item.id);
    const isStarred = starData?.data?.isStarred ?? false;

    const handleOpen = () => {
        if (isFolder) {
            navigate(isAdmin ? `/admin/drive/${item.id}` : `/drive/${item.id}`);
            return;
        }

        // Handling File clicks
        if (item.parentId) {
            navigate(isAdmin ? `/admin/drive/${item.parentId}` : `/drive/${item.parentId}`, { state: { selectedNodeId: item.id } });
        } else {
            navigate(isAdmin ? `/admin/drive` : `/drive`, { state: { selectedNodeId: item.id } });
        }
    };

    return (
        <>
            {localError && (
                <Alert severity="error" onClose={() => setLocalError(null)} sx={{ mb: 1, borderRadius: 2 }}>
                    {localError}
                </Alert>
            )}
            <StyledListItem
                divider
                isFolder={isFolder}
                onClick={handleOpen}
                secondaryAction={
                    <Stack direction="row" spacing={0.5} alignItems="center">
                        <StarToggle nodeId={item.id} initialIsStarred={isStarred} onError={setLocalError} />

                        {isOwner && (
                            <>
                                <Tooltip title="Public Links">
                                    <IconButton onClick={(e) => { e.stopPropagation(); setPublicLinkDialogOpen(true); }} size="small">
                                        <PublicOutlined fontSize="small" />
                                    </IconButton>
                                </Tooltip>
                                <Tooltip title="Share">
                                    <IconButton onClick={(e) => { e.stopPropagation(); setShareDialogOpen(true); }} size="small">
                                        <ShareOutlined fontSize="small" />
                                    </IconButton>
                                </Tooltip>
                            </>
                        )}

                        {isFile && (
                            <Tooltip title="Version History">
                                <IconButton onClick={(e) => { e.stopPropagation(); setVersionHistoryOpen(true); }} size="small">
                                    <HistoryOutlined fontSize="small" />
                                </IconButton>
                            </Tooltip>
                        )}

                        {isFile && <OpenFileButton node={item} onError={setLocalError} />}

                        <PermissionGuard requiredLevel="EDIT" nodeAccess={item.accessLevel}>
                            <RenameNodeButton node={item} />
                            <DeleteNodeButton node={item} />
                        </PermissionGuard>
                    </Stack>
                }
            >
                <ListItemIcon sx={{ minWidth: 42 }}>
                    <IconBox isFolder={isFolder}>
                        {getNodeIcon(isFolder)}
                    </IconBox>
                </ListItemIcon>

                <ListItemText
                    primary={item.name}
                    secondary={isFolder ? "Folder" : "File"}
                    primaryTypographyProps={{ fontWeight: 600, fontSize: "0.875rem" }}
                    secondaryTypographyProps={{ fontSize: "0.75rem" }}
                />
            </StyledListItem>

            {isOwner && shareDialogOpen && (
                <ShareNodeDialog
                    open={shareDialogOpen}
                    onClose={() => setShareDialogOpen(false)}
                    node={item}
                />
            )}

            {isOwner && publicLinkDialogOpen && (
                <CreatePublicLinkDialog
                    open={publicLinkDialogOpen}
                    onClose={() => setPublicLinkDialogOpen(false)}
                    node={item}
                />
            )}

            {isFile && versionHistoryOpen && (
                <VersionHistoryDialog
                    open={versionHistoryOpen}
                    onClose={() => setVersionHistoryOpen(false)}
                    node={item}
                />
            )}
        </>
    );
}