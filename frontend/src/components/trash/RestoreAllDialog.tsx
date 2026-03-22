import { RestoreFromTrash } from "@mui/icons-material";
import {
    Button,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    Stack,
    Typography,
} from "@mui/material";
import { useState } from "react";
import { useRestoreAllTrashItemsMutation } from "../../services/trashApi";
import { getApiErrorMessage } from "../../utils/getApiErrorMessage";

type RestoreAllDialogProps = {
    onError: (message: string) => void;
};

export function RestoreAllDialog({ onError }: RestoreAllDialogProps) {
    const [open, setOpen] = useState(false);
    const [restoreAllTrashItems, { isLoading }] = useRestoreAllTrashItemsMutation();

    const handleConfirm = async () => {
        try {
            await restoreAllTrashItems().unwrap();
            setOpen(false);
        } catch (error) {
            onError(getApiErrorMessage(error, "Failed to restore all trash items."));
        }
    };

    return (
        <>
            <Button
                variant="outlined"
                startIcon={<RestoreFromTrash />}
                onClick={() => setOpen(true)}
            >
                Restore All
            </Button>

            <Dialog open={open} onClose={() => setOpen(false)} fullWidth maxWidth="sm">
                <DialogTitle>Restore all trash items</DialogTitle>

                <DialogContent>
                    <Stack spacing={2} sx={{ pt: 1 }}>
                        <Typography>
                            This will restore all items currently in your trash.
                        </Typography>
                        <Typography color="text.secondary">
                            Parent folders may also be restored automatically where needed.
                        </Typography>
                    </Stack>
                </DialogContent>

                <DialogActions>
                    <Button onClick={() => setOpen(false)}>Cancel</Button>
                    <Button onClick={handleConfirm} disabled={isLoading} variant="contained">
                        Restore All
                    </Button>
                </DialogActions>
            </Dialog>
        </>
    );
}