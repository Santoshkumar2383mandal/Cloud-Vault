import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { EditOutlined } from "@mui/icons-material";
import {
    Alert,
    Button,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    IconButton,
    Stack,
    TextField,
} from "@mui/material";
import type { StorageNode } from "../../types/storage";
import { useRenameNodeMutation } from "../../services/storageApi";
import { getApiErrorMessage } from "../../utils/getApiErrorMessage";
import { renameNodeFormSchema } from "./storageForm.schemas";

type RenameNodeDialogProps = {
    node: StorageNode;
    open: boolean;
    onClose: () => void;
};

export function RenameNodeDialog({ node, open, onClose }: RenameNodeDialogProps) {
    const {
        register,
        handleSubmit,
        reset,
        formState: { errors },
    } = useForm({
        resolver: zodResolver(renameNodeFormSchema),
        defaultValues: { name: node.name },
        mode: "onSubmit",
    });

    const [renameNode, { isLoading, error }] = useRenameNodeMutation();

    const apiErrorMessage = useMemo(() => {
        return error ? getApiErrorMessage(error, "Failed to rename item.") : null;
    }, [error]);

    const handleClose = () => {
        onClose();
        reset({ name: node.name });
    };

    const onSubmit = async (data: { name: string }) => {
        await renameNode({
            nodeId: node.id,
            body: { name: data.name },
        }).unwrap();

        onClose();
    };

    return (
        <Dialog open={open} onClose={handleClose} fullWidth maxWidth="xs" onClick={(e) => e.stopPropagation()}>
            <form onSubmit={handleSubmit(onSubmit)}>
                <DialogTitle>Rename {node.type.toLowerCase()}</DialogTitle>

                <DialogContent>
                    <Stack spacing={2} sx={{ pt: 1 }}>
                        {apiErrorMessage ? <Alert severity="error">{apiErrorMessage}</Alert> : null}

                        <TextField
                            {...register("name")}
                            autoFocus
                            fullWidth
                            label="Name"
                            error={!!errors.name}
                            helperText={errors.name?.message as string ?? " "}
                        />
                    </Stack>
                </DialogContent>

                <DialogActions>
                    <Button onClick={handleClose}>Cancel</Button>
                    <Button type="submit" disabled={isLoading}>
                        Save
                    </Button>
                </DialogActions>
            </form>
        </Dialog>
    );
}

type RenameNodeButtonProps = {
    node: StorageNode;
};

export function RenameNodeButton({ node }: RenameNodeButtonProps) {
    const [open, setOpen] = useState(false);

    return (
        <>
            <IconButton
                edge="end"
                onClick={(event) => {
                    event.stopPropagation();
                    setOpen(true);
                }}
            >
                <EditOutlined />
            </IconButton>

            <RenameNodeDialog node={node} open={open} onClose={() => setOpen(false)} />
        </>
    );
}