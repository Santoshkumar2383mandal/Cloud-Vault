import { DescriptionOutlined, FolderOutlined } from "@mui/icons-material";
import {
    ListItem,
    ListItemIcon,
    ListItemText,
} from "@mui/material";
import { useNavigate } from "react-router-dom";
import { useState } from "react";
import { Stack } from "@mui/material";
import type { SharedWithMeItem } from "../../types/sharing";
import { PermissionBadge } from "./PermissionBadge";
import { useLazyGetFileAccessUrlQuery } from "../../services/storageApi";
import { getApiErrorMessage } from "../../utils/getApiErrorMessage";
import { Tooltip, IconButton, Chip } from "@mui/material";
import { VersionHistoryDialog } from "../file-versions/VersionHistoryDialog";
import { PermissionGuard } from "../storage/PermissionGuard";
import { RenameNodeButton } from "../storage/RenameNodeButton";
import { DeleteNodeButton } from "../storage/DeleteNodeButton";
import { HistoryOutlined } from "@mui/icons-material";
import { Alert, Snackbar } from "@mui/material";

type SharedItemRowProps = {
    item: SharedWithMeItem;
};

export function SharedItemRow({ item }: SharedItemRowProps) {
    const navigate = useNavigate();
    const [getFileAccessUrl, { isFetching }] = useLazyGetFileAccessUrlQuery();
    const [isOpening, setIsOpening] = useState(false);
    const [errorMsg, setErrorMsg] = useState<string | null>(null);
    const [versionHistoryOpen, setVersionHistoryOpen] = useState(false);

    const handleOpen = async () => {
        if (item.isDeleted) return;

        if (item.nodeType === "FOLDER") {
            navigate(`/drive/${item.nodeId}`);
        } else {
            if (isFetching || isOpening) return;
            setIsOpening(true);
            try {
                const response = await getFileAccessUrl(item.nodeId).unwrap();
                if (response.data?.url) {
                    window.open(response.data.url, "_blank", "noopener,noreferrer");
                } else {
                    setErrorMsg("No secure URL found for this file.");
                }
            } catch (error: any) {
                // If the item was trashed/deleted, the backend returns 404 or 403
                const errMsg = error?.data?.message?.toLowerCase() || "";
                if (error.status === 404 || errMsg.includes("trash") || errMsg.includes("not found")) {
                    setErrorMsg("This item is no longer available or was moved to trash by the owner.");
                } else {
                    setErrorMsg(getApiErrorMessage(error, "Failed to fetch file access URL."));
                }
            } finally {
                setIsOpening(false);
            }
        }
    };

    const ownerDisplay = item.owner ? (item.owner.fullName || item.owner.email) : item.ownerId;
    const secondaryText = `Shared by ${ownerDisplay} • ${new Date(item.sharedAt).toLocaleDateString()}`;

    return (
        <>
            <ListItem
                divider
                onClick={handleOpen}
                sx={{
                    cursor: item.isDeleted ? "not-allowed" : (item.nodeType === "FOLDER" || (!isFetching && !isOpening)) ? "pointer" : "wait",
                    opacity: item.isDeleted ? 0.5 : (isFetching || isOpening) ? 0.6 : 1,
                    bgcolor: item.isDeleted ? "rgba(0,0,0,0.02)" : "transparent",
                    transition: "all 0.2s ease"
                }}
                secondaryAction={
                    <Stack direction="row" spacing={1.5} alignItems="center">
                        {item.isDeleted && (
                            <Chip 
                                label="Removed by Owner" 
                                size="small" 
                                color="error" 
                                variant="outlined" 
                                sx={{ height: 22, fontSize: "0.7rem", fontWeight: 600 }} 
                            />
                        )}
                        <PermissionBadge permission={item.permission} />
                        <PermissionGuard requiredLevel="EDIT" nodeAccess={item.permission}>
                            <RenameNodeButton node={{
                                id: item.nodeId,
                                name: item.nodeName,
                                type: item.nodeType,
                                accessLevel: item.permission,
                                parentId: null,
                                ownerId: item.ownerId,
                                createdAt: new Date(item.sharedAt).toISOString(),
                                updatedAt: new Date(item.sharedAt).toISOString()
                            }} />
                            <DeleteNodeButton node={{
                                id: item.nodeId,
                                name: item.nodeName,
                                type: item.nodeType,
                                accessLevel: item.permission,
                                parentId: null,
                                ownerId: item.ownerId,
                                createdAt: new Date(item.sharedAt).toISOString(),
                                updatedAt: new Date(item.sharedAt).toISOString()
                            }} />
                        </PermissionGuard>

                        {!item.isDeleted && item.nodeType === "FILE" && (
                            <Tooltip title="Version History">
                                <IconButton
                                    onClick={(e) => { e.stopPropagation(); setVersionHistoryOpen(true); }}
                                    size="small"
                                >
                                    <HistoryOutlined fontSize="small" />
                                </IconButton>
                            </Tooltip>
                        )}
                    </Stack>
                }
            >
                <ListItemIcon>
                    {item.nodeType === "FOLDER" ? <FolderOutlined /> : <DescriptionOutlined />}
                </ListItemIcon>
                <ListItemText primary={item.nodeName} secondary={secondaryText} />
            </ListItem>

            <Snackbar
                open={!!errorMsg}
                autoHideDuration={6000}
                onClose={() => setErrorMsg(null)}
                anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
            >
                <Alert onClose={() => setErrorMsg(null)} severity="error" sx={{ width: "100%" }}>
                    {errorMsg}
                </Alert>
            </Snackbar>

            {versionHistoryOpen && item.nodeType === "FILE" && (
                <VersionHistoryDialog
                    open={versionHistoryOpen}
                    onClose={() => setVersionHistoryOpen(false)}
                    node={{
                        id: item.nodeId,
                        name: item.nodeName,
                        type: item.nodeType,
                        accessLevel: item.permission,
                        parentId: null,
                        ownerId: item.ownerId,
                        createdAt: new Date(item.sharedAt).toISOString(),
                        updatedAt: new Date(item.sharedAt).toISOString()
                    }}
                />
            )}
        </>
    );
}
