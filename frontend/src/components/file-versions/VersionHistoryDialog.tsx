import {
    Box,
    Button,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    IconButton,
    Typography,
    Alert,
} from "@mui/material";
import { CloseOutlined, CompareOutlined } from "@mui/icons-material";
import { useState } from "react";
import type { StorageNode } from "../../types/storage";
import { useGetFileVersionsQuery } from "../../services/fileVersionsApi";
import { VersionList } from "./VersionList";
import { VersionDiffDialog } from "./VersionDiffDialog";
import Loading from "../Loading";

type VersionHistoryDialogProps = {
    open: boolean;
    onClose: () => void;
    node: StorageNode;
};

// Supported extensions for Diff
const DIFF_SUPPORTED_EXTENSIONS = new Set([".txt", ".md", ".json", ".csv"]);

/**
 * Dialog displaying the version history for a file.
 * We attach version history to the existing file row rather than creating
 * separate explorer items. This preserves the logical "one file" view
 * in the main drive, while keeping history accessible on demand.
 */
export function VersionHistoryDialog({ open, onClose, node }: VersionHistoryDialogProps) {
    const { data: response, isLoading, isError } = useGetFileVersionsQuery(
        { nodeId: node.id },
        { skip: !open }
    );

    // Track selected version IDs for the diff compare tool
    const [selectedVersionIds, setSelectedVersionIds] = useState<Set<string>>(new Set());
    const [diffDialogOpen, setDiffDialogOpen] = useState(false);

    const versions = response?.data.items ?? [];
    
    // Diff preview is only available for supported text-based extensions
    const fileExtension = (node.extension ?? "").toLowerCase();
    const isDiffSupported = DIFF_SUPPORTED_EXTENSIONS.has(fileExtension);
    const hasEnoughVersions = versions.length > 1;

    // We need exactly two versions selected to compare
    const canCompare = selectedVersionIds.size === 2;

    const handleToggleSelect = (versionId: string) => {
        const newSelected = new Set(selectedVersionIds);
        if (newSelected.has(versionId)) {
            newSelected.delete(versionId);
        } else {
            // Unshift the oldest selection if we already have 2, or just add
            if (newSelected.size >= 2) {
                const firstAdded = Array.from(newSelected)[0];
                newSelected.delete(firstAdded);
            }
            newSelected.add(versionId);
        }
        setSelectedVersionIds(newSelected);
    };

    const handleClose = () => {
        setSelectedVersionIds(new Set());
        onClose();
    };

    const handleCompareClick = () => {
        if (canCompare) {
            setDiffDialogOpen(true);
        }
    };

    return (
        <>
            <Dialog 
                open={open} 
                onClose={handleClose} 
                maxWidth="md" 
                fullWidth
                PaperProps={{
                    sx: { borderRadius: 3, boxShadow: "0 20px 25px -5px rgb(0 0 0 / 0.1)" }
                }}
            >
                <DialogTitle sx={{ 
                    m: 0, 
                    p: 3, 
                    pb: 2,
                    display: "flex", 
                    justifyContent: "space-between", 
                    alignItems: "center" 
                }}>
                    <Box>
                        <Typography variant="h6" fontWeight="bold">
                            Version History
                        </Typography>
                        <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                            {node.name}
                        </Typography>
                    </Box>
                    <IconButton onClick={handleClose} size="small" sx={{ color: "text.secondary" }}>
                        <CloseOutlined />
                    </IconButton>
                </DialogTitle>
                
                <DialogContent sx={{ p: 0, display: "flex", flexDirection: "column" }}>
                    <Box sx={{ px: 3, pb: 2 }}>
                        {!isDiffSupported && hasEnoughVersions && (
                            <Alert severity="info" sx={{ mb: 2, borderRadius: 2 }}>
                                Compare feature is only available for text files (.txt, .md, .csv, .json).
                            </Alert>
                        )}
                        {isLoading ? (
                            <Box sx={{ py: 6 }}><Loading /></Box>
                        ) : isError ? (
                            <Alert severity="error" sx={{ borderRadius: 2 }}>
                                Failed to load version history.
                            </Alert>
                        ) : versions.length === 0 ? (
                            <Alert severity="info" sx={{ borderRadius: 2 }}>
                                No version history available for this file.
                            </Alert>
                        ) : (
                            <VersionList
                                versions={versions}
                                nodeAccess={node.accessLevel}
                                nodeId={node.id}
                                selectedVersionIds={selectedVersionIds}
                                onToggleSelect={handleToggleSelect}
                                isDiffSupported={isDiffSupported}
                            />
                        )}
                    </Box>
                </DialogContent>
                
                <DialogActions sx={{ p: 3, pt: 2, borderTop: "1px solid #f1f5f9" }}>
                    {isDiffSupported && versions.length > 1 && (
                        <Box sx={{ display: 'flex', alignItems: 'center', flexGrow: 1 }}>
                            <Button
                                startIcon={<CompareOutlined />}
                                variant="outlined"
                                disabled={!canCompare}
                                onClick={handleCompareClick}
                                sx={{ borderRadius: 2, textTransform: "none", fontWeight: 600 }}
                            >
                                Compare Selected ({selectedVersionIds.size}/2)
                            </Button>
                        </Box>
                    )}
                    <Button 
                        onClick={handleClose} 
                        variant="contained" 
                        disableElevation
                        sx={{ borderRadius: 2, textTransform: "none", fontWeight: 600 }}
                    >
                        Close
                    </Button>
                </DialogActions>
            </Dialog>

            {diffDialogOpen && canCompare && (
                <VersionDiffDialog
                    open={diffDialogOpen}
                    onClose={() => setDiffDialogOpen(false)}
                    nodeId={node.id}
                    fileName={node.name}
                    selectedVersionIds={Array.from(selectedVersionIds)}
                />
            )}
        </>
    );
}
