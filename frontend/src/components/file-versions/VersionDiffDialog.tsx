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
import { CloseOutlined } from "@mui/icons-material";
import { useGetDiffVersionsQuery } from "../../services/fileVersionsApi";
import { getApiErrorMessage } from "../../utils/getApiErrorMessage";
import { VersionDiffViewer } from "./VersionDiffViewer";
import Loading from "../Loading";

type VersionDiffDialogProps = {
    open: boolean;
    onClose: () => void;
    nodeId: string;
    fileName: string;
    selectedVersionIds: string[];
};

export function VersionDiffDialog({ open, onClose, nodeId, fileName, selectedVersionIds }: VersionDiffDialogProps) {
    // We expect exactly 2 selected items
    const fromVersionId = selectedVersionIds[1]; // older
    const toVersionId = selectedVersionIds[0];   // newer

    // Sort logic relies on the caller rendering the list in desc date order, 
    // where set picks them up. If the backend fails order due to manual select timing, 
    // the backend still handles any two IDs properly computing `fromText` and `toText` 
    // by their explicit payload parameters.

    const { data: response, isLoading, isError, error } = useGetDiffVersionsQuery(
        { nodeId, fromVersionId, toVersionId },
        { skip: !open || selectedVersionIds.length !== 2 }
    );

    const diffResult = response?.data;

    const errorMsg = getApiErrorMessage(error, "Failed to load diff comparison.");

    return (
        <Dialog
            open={open}
            onClose={onClose}
            maxWidth="lg"
            fullWidth
            PaperProps={{
                sx: { borderRadius: 3, boxShadow: "0 20px 25px -5px rgb(0 0 0 / 0.1)", height: '85vh' }
            }}
        >
            <DialogTitle sx={{
                m: 0,
                p: 3,
                pb: 2,
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                borderBottom: "1px solid #f1f5f9"
            }}>
                <Box>
                    <Typography variant="h6" fontWeight="bold">
                        Compare Versions
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5, display: "flex", gap: 1 }}>
                        <span>{fileName}</span>
                        {diffResult && (
                            <span style={{ fontWeight: 600 }}>
                                (v{diffResult.fromVersionNumber} &rarr; v{diffResult.toVersionNumber})
                            </span>
                        )}
                    </Typography>
                </Box>
                <IconButton onClick={onClose} size="small" sx={{ color: "text.secondary" }}>
                    <CloseOutlined />
                </IconButton>
            </DialogTitle>

            <DialogContent sx={{ p: 0, display: "flex", flexDirection: "column" }}>
                {isLoading ? (
                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 1 }}>
                        <Loading />
                    </Box>
                ) : isError ? (
                    <Box sx={{ p: 3 }}>
                        <Alert severity="error" sx={{ borderRadius: 2 }}>{errorMsg}</Alert>
                    </Box>
                ) : diffResult ? (
                    <Box sx={{ flex: 1, overflowY: 'auto', p: 2 }}>
                        <VersionDiffViewer lines={diffResult.lines} />
                    </Box>
                ) : null}
            </DialogContent>

            <DialogActions sx={{ p: 3, pt: 2, borderTop: "1px solid #f1f5f9" }}>
                <Button
                    onClick={onClose}
                    variant="contained"
                    disableElevation
                    sx={{ borderRadius: 2, textTransform: "none", fontWeight: 600 }}
                >
                    Close Comparison
                </Button>
            </DialogActions>
        </Dialog>
    );
}
