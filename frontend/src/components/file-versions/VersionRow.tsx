import { Box, IconButton, Tooltip, Typography, Chip } from "@mui/material";
import { DownloadOutlined, RestoreOutlined } from "@mui/icons-material";
import { useState } from "react";
import type { FileVersionListItem } from "../../types/fileVersions";
import { useLazyGetVersionAccessUrlQuery, useRestoreVersionMutation } from "../../services/fileVersionsApi";
import { getApiErrorMessage } from "../../utils/getApiErrorMessage";

// Custom styled checkbox to align with theme
const StyledCheckbox = ({ checked, onChange }: { checked: boolean, onChange: () => void }) => (
    <Box
        onClick={onChange}
        sx={{
            width: 18,
            height: 18,
            borderRadius: 1,
            border: "2px solid",
            borderColor: checked ? "primary.main" : "text.disabled",
            bgcolor: checked ? "primary.main" : "transparent",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            cursor: "pointer",
            transition: "all 0.2s",
            "&:hover": {
                borderColor: "primary.main"
            }
        }}
    >
        {checked && (
            <Box sx={{ width: 10, height: 10, bgcolor: "white", borderRadius: "1px" }} />
        )}
    </Box>
);

type VersionRowProps = {
    version: FileVersionListItem;
    nodeAccess?: "OWNER" | "EDIT" | "VIEW";
    nodeId: string;
    isSelected: boolean;
    onToggleSelect: () => void;
    showCheckbox: boolean;
};

function formatBytes(bytes: number, decimals = 2) {
    if (!+bytes) return "0 Bytes";
    const k = 1024;
    const dm = decimals < 0 ? 0 : decimals;
    const sizes = ["Bytes", "KB", "MB", "GB", "TB", "PB", "EB", "ZB", "YB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return `${parseFloat((bytes / Math.pow(k, i)).toFixed(dm))} ${sizes[i]}`;
}

export function VersionRow({ version, nodeAccess, nodeId, isSelected, onToggleSelect, showCheckbox }: VersionRowProps) {
    const [downloadTrigger] = useLazyGetVersionAccessUrlQuery();
    const [restoreTrigger] = useRestoreVersionMutation();
    const [isRestoring, setIsRestoring] = useState(false);
    const [isDownloading, setIsDownloading] = useState(false);

    // Only OWNER and EDIT roles can restore versions
    const canRestore = nodeAccess === "OWNER" || nodeAccess === "EDIT";

    const handleDownload = async () => {
        setIsDownloading(true);
        try {
            const { data } = await downloadTrigger({ nodeId, versionId: version.id }).unwrap();
            if (data?.url) {
                const a = document.createElement("a");
                a.href = data.url;
                // Force download behavior using an artificial click
                a.target = "_blank";
                a.download = "";
                document.body.appendChild(a);
                a.click();
                document.body.removeChild(a);
            }
        } catch (error) {
            console.error("Failed to download version", error);
            alert(getApiErrorMessage(error, "Failed to download version."));
        } finally {
            setIsDownloading(false);
        }
    };

    const handleRestore = async () => {
        if (!window.confirm("Restore this version? This will create a new current version from this file's contents.")) {
            return;
        }

        setIsRestoring(true);
        try {
            await restoreTrigger({ nodeId, versionId: version.id }).unwrap();
            // Tags invalidation handles the UI refresh automatically
        } catch (error) {
            console.error("Failed to restore version", error);
            alert(getApiErrorMessage(error, "Failed to restore version."));
        } finally {
            setIsRestoring(false);
        }
    };

    const formattedDate = new Date(version.createdAt).toLocaleString(undefined, {
        year: 'numeric', month: 'short', day: 'numeric',
        hour: 'numeric', minute: '2-digit'
    });

    return (
        <Box
            sx={{
                display: "flex",
                alignItems: "center",
                px: 2,
                py: 1.5,
                bgcolor: isSelected ? "rgba(99, 102, 241, 0.04)" : "transparent",
                transition: "background-color 0.2s"
            }}
        >
            {showCheckbox && (
                <Box sx={{ width: 42, display: "flex", alignItems: "center" }}>
                    <StyledCheckbox checked={isSelected} onChange={onToggleSelect} />
                </Box>
            )}

            <Box sx={{ flex: 1 }}>
                <Typography variant="body2" fontWeight={500} color="text.primary" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    {formattedDate}
                    {version.isCurrent && (
                        <Chip label="Current" size="small" color="primary" sx={{ height: 20, fontSize: "0.65rem", fontWeight: "bold" }} />
                    )}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                    Version {version.versionNumber}
                </Typography>
            </Box>

            <Box sx={{ flex: 1.5, display: { xs: 'none', sm: 'block' } }}>
                <Typography variant="body2" color="text.secondary" noWrap title={version.uploadedByEmail}>
                    {version.uploadedByEmail}
                </Typography>
            </Box>

            <Box sx={{ width: 80, textAlign: "right" }}>
                <Typography variant="body2" color="text.secondary">
                    {formatBytes(version.size)}
                </Typography>
            </Box>

            <Box sx={{ width: 100, display: "flex", justifyContent: "flex-end", gap: 0.5 }}>
                <Tooltip title="Download">
                    <span>
                        <IconButton
                            size="small"
                            onClick={handleDownload}
                            disabled={isDownloading}
                            sx={{ color: "text.secondary", "&:hover": { color: "primary.main", bgcolor: "primary.50" } }}
                        >
                            <DownloadOutlined fontSize="small" />
                        </IconButton>
                    </span>
                </Tooltip>

                {canRestore && !version.isCurrent && (
                    <Tooltip title="Restore this version">
                        <span>
                            <IconButton
                                size="small"
                                onClick={handleRestore}
                                disabled={isRestoring || version.isCurrent}
                                sx={{ color: "text.secondary", "&:hover": { color: "warning.main", bgcolor: "warning.50" } }}
                            >
                                <RestoreOutlined fontSize="small" />
                            </IconButton>
                        </span>
                    </Tooltip>
                )}
            </Box>
        </Box>
    );
}
