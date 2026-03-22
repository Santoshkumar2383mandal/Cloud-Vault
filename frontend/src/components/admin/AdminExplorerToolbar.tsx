import { useState, useRef } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { styled } from "@mui/material/styles";
import { GradientButton, ToolbarButton } from "../../components/common/styled-buttons";
import {
    Box,
    Button,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    TextField,
    Alert,
    CircularProgress,
} from "@mui/material";
import {
    CreateNewFolder as NewFolderIcon,
    CloudUpload as UploadIcon,
    DriveFileRenameOutline as RenameIcon,
    DeleteOutline as DeleteIcon,
    Share as ShareIcon,
    Link as LinkIcon,
    Search as SearchIcon,
} from "@mui/icons-material";
import { useNavigate } from "react-router-dom";
import { useCreateFolderMutation } from "../../services/storageApi";
import { useCloudinaryUpload } from "../../hooks/useCloudinaryUpload";
import { getApiErrorMessage } from "../../utils/getApiErrorMessage";

const createFolderSchema = z.object({
    name: z.string().trim().min(1, "Folder name is required").max(60, "Folder name is too long"),
});

type CreateFolderFormValues = z.infer<typeof createFolderSchema>;

type AdminExplorerToolbarProps = {
    parentId: string | null;
    selectedNodeId?: string | null;
    onRename?: () => void;
    onDelete?: () => void;
    onShare?: () => void;
    onPublicLink?: () => void;
};

// --- Styled Components ---

const ToolbarContainer = styled(Box)(() => ({
    display: "flex",
    flexWrap: "wrap",
    gap: 6,
    marginBottom: 16,
}));

const HiddenInput = styled('input')({
    display: 'none',
});

const CreateDialogButton = styled(Button)(({ theme }) => ({
    textTransform: "none",
    borderRadius: theme.spacing(1),
    background: "linear-gradient(135deg, #6366f1, #8b5cf6)",
    "&:hover": {
        background: "linear-gradient(135deg, #4f46e5, #7c3aed)",
    },
}));

// --- Helper Components ---

function UploadStatusIcon({ isLoading }: { isLoading: boolean }) {
    if (isLoading) return <CircularProgress size={16} sx={{ color: "#6366f1" }} />;
    return <UploadIcon fontSize="small" />;
}

export function AdminExplorerToolbar({
    parentId,
    selectedNodeId,
    onRename,
    onDelete,
    onShare,
    onPublicLink,
}: AdminExplorerToolbarProps) {
    const navigate = useNavigate();
    const [isFolderDialogOpen, setIsFolderDialogOpen] = useState(false);

    const {
        register: registerFolder,
        handleSubmit: handleFolderSubmit,
        reset: resetFolder,
        formState: { errors: folderErrors },
    } = useForm<CreateFolderFormValues>({
        resolver: zodResolver(createFolderSchema),
        defaultValues: { name: "" },
    });

    const [createFolder, { isLoading: isCreatingFolder, error: createFolderError }] = useCreateFolderMutation();
    const { uploadFile, isLoading: isUploadLoading, error: uploadError, resetError: resetUploadError } = useCloudinaryUpload({ parentId });
    const fileInputRef = useRef<HTMLInputElement>(null);

    const onCreateFolder = async (data: CreateFolderFormValues) => {
        try {
            await createFolder({ name: data.name, parentId }).unwrap();
            setIsFolderDialogOpen(false);
            resetFolder();
        } catch (_err: unknown) {
            // API error displayed from createFolderError RTK state
        }
    };

    const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (!file) return;

        const success = await uploadFile(file);

        if (!success && fileInputRef.current) {
            fileInputRef.current.value = "";
        }
    };

    return (
        <ToolbarContainer>
            <GradientButton
                size="small"
                startIcon={<NewFolderIcon fontSize="small" />}
                onClick={() => setIsFolderDialogOpen(true)}
                sx={{ fontSize: "0.8125rem", py: 0.75, px: 1.5 }}
            >
                New Folder
            </GradientButton>

            <HiddenInput type="file" ref={fileInputRef} onChange={handleFileChange} />

            <ToolbarButton
                variant="outlined"
                color="inherit"
                size="small"
                startIcon={<UploadStatusIcon isLoading={isUploadLoading} />}
                onClick={() => {
                    resetUploadError();
                    fileInputRef.current?.click();
                }}
                disabled={isUploadLoading}
            >
                {isUploadLoading ? "Uploading..." : "Upload"}
            </ToolbarButton>

            <ToolbarButton
                variant="outlined"
                color="inherit"
                size="small"
                startIcon={<RenameIcon fontSize="small" />}
                onClick={onRename}
                disabled={!selectedNodeId}
            >
                Rename
            </ToolbarButton>

            <ToolbarButton
                variant="outlined"
                color="inherit"
                size="small"
                startIcon={<DeleteIcon fontSize="small" />}
                onClick={onDelete}
                disabled={!selectedNodeId}
            >
                Move to Trash
            </ToolbarButton>

            <ToolbarButton
                variant="outlined"
                color="inherit"
                size="small"
                startIcon={<ShareIcon fontSize="small" />}
                onClick={onShare}
                disabled={!selectedNodeId}
            >
                Internal Share
            </ToolbarButton>

            <ToolbarButton
                variant="outlined"
                color="inherit"
                size="small"
                startIcon={<LinkIcon fontSize="small" />}
                onClick={onPublicLink}
                disabled={!selectedNodeId}
            >
                Public Link
            </ToolbarButton>

            <ToolbarButton
                variant="outlined"
                color="inherit"
                size="small"
                startIcon={<SearchIcon fontSize="small" />}
                onClick={() => navigate("/admin/search")}
            >
                Search
            </ToolbarButton>

            {uploadError && (
                <Alert severity="error" sx={{ width: "100%", mt: 0.5 }}>{uploadError}</Alert>
            )}

            <Dialog open={isFolderDialogOpen} onClose={() => { setIsFolderDialogOpen(false); resetFolder(); }} maxWidth="xs" fullWidth>
                <DialogTitle>Create New Folder</DialogTitle>
                <Box component="form" onSubmit={handleFolderSubmit(onCreateFolder)}>
                    <DialogContent>
                        {createFolderError ? (
                            <Alert severity="error" sx={{ mb: 2 }}>{String(getApiErrorMessage(createFolderError, "Error"))}</Alert>
                        ) : null}
                        <TextField
                            autoFocus
                            fullWidth
                            margin="dense"
                            label="Folder Name"
                            {...registerFolder("name")}
                            error={!!folderErrors.name}
                            helperText={folderErrors.name?.message}
                        />
                    </DialogContent>
                    <DialogActions sx={{ px: 3, pb: 2 }}>
                        <Button onClick={() => { setIsFolderDialogOpen(false); resetFolder(); }} color="inherit" sx={{ textTransform: "none" }}>Cancel</Button>
                        <CreateDialogButton
                            type="submit"
                            variant="contained"
                            disabled={isCreatingFolder}
                        >
                            {isCreatingFolder ? "Creating..." : "Create"}
                        </CreateDialogButton>
                    </DialogActions>
                </Box>
            </Dialog>
        </ToolbarContainer>
    );
}
