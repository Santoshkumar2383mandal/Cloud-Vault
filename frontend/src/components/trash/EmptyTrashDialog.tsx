import { DeleteForever } from "@mui/icons-material";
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
import { useEmptyTrashMutation } from "../../services/trashApi";
import { getApiErrorMessage } from "../../utils/getApiErrorMessage";

type EmptyTrashDialogProps = {
    onError: (message: string) => void;
};

export function EmptyTrashDialog({ onError }: EmptyTrashDialogProps) {
    const [open, setOpen] = useState(false);
    const [emptyTrash, { isLoading }] = useEmptyTrashMutation();

    const handleConfirm = async () => {
        try {
            await emptyTrash().unwrap();
            setOpen(false);
        } catch (error) {
            onError(getApiErrorMessage(error, "Failed to empty trash."));
        }
    };

    return (
        <>
            <Button
                color="error"
                variant="contained"
                startIcon={<DeleteForever />}
                onClick={() => setOpen(true)}
            >
                Empty Trash
            </Button>

            <Dialog open={open} onClose={() => setOpen(false)} fullWidth maxWidth="sm">
                <DialogTitle>Empty trash permanently</DialogTitle>

                <DialogContent>
                    <Stack spacing={2} sx={{ pt: 1 }}>
                        <Typography>
                            This action permanently deletes all items currently in your trash.
                        </Typography>
                        <Typography color="error">
                            This cannot be undone.
                        </Typography>
                    </Stack>
                </DialogContent>

                <DialogActions>
                    <Button onClick={() => setOpen(false)}>Cancel</Button>
                    <Button
                        onClick={handleConfirm}
                        disabled={isLoading}
                        color="error"
                        variant="contained"
                    >
                        Empty Trash
                    </Button>
                </DialogActions>
            </Dialog>
        </>
    );
}