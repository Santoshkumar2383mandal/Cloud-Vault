import { useForm, Controller } from "react-hook-form";
import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Button,
    Typography,
    Box,
    Divider,
    Alert,
    TextField,
} from "@mui/material";
import type { StorageNode } from "../../types/storage";
import { useCreatePublicLinkMutation } from "../../services/publicLinksApi";
import { getApiErrorMessage } from "../../utils/getApiErrorMessage";
import { PublicLinksList } from "./PublicLinksList";

type CreatePublicLinkFormValues = {
    expiryDays: string;
};

type Props = {
    open: boolean;
    onClose: () => void;
    node: StorageNode;
};

export function CreatePublicLinkDialog({ open, onClose, node }: Props) {
    const [createLink, { isLoading, error }] = useCreatePublicLinkMutation();

    const {
        control,
        handleSubmit,
        reset,
        formState: { errors },
    } = useForm<CreatePublicLinkFormValues>({
        defaultValues: { expiryDays: "" },
    });

    const onSubmit = async (data: CreatePublicLinkFormValues) => {
        let expiresAt: string | null = null;
        const days = data.expiryDays === "" ? null : Number(data.expiryDays);
        if (days !== null && days > 0) {
            const date = new Date();
            date.setDate(date.getDate() + days);
            expiresAt = date.toISOString();
        }

        try {
            await createLink({ nodeId: node.id, expiresAt }).unwrap();
            reset();
        } catch (err) {
            console.error("Failed to create public link", err);
        }
    };

    return (
        <Dialog open={open} onClose={isLoading ? undefined : onClose} maxWidth="sm" fullWidth>
            <DialogTitle>Manage Public Links</DialogTitle>
            <DialogContent dividers>
                <Typography variant="subtitle2" gutterBottom>
                    Share "{node.name}" directly via a public URL
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                    Anyone with this link will have view-only access.
                </Typography>

                {error ? (
                    <Alert severity="error" sx={{ mb: 2 }}>
                        {getApiErrorMessage(error, "Failed to generate link.")}
                    </Alert>
                ) : null}

                <Box component="form" onSubmit={handleSubmit(onSubmit)} display="flex" gap={2} alignItems="flex-start" mb={3}>
                    <Controller
                        name="expiryDays"
                        control={control}
                        render={({ field }) => (
                            <TextField
                                {...field}
                                label="Expires in (days)"
                                type="number"
                                size="small"
                                placeholder="Never"
                                InputProps={{ inputProps: { min: 1 } }}
                                error={Boolean(errors.expiryDays)}
                                helperText={errors.expiryDays?.message}
                                sx={{ width: 150 }}
                            />
                        )}
                    />
                    <Button
                        type="submit"
                        variant="contained"
                        color="primary"
                        disabled={isLoading}
                        sx={{ height: 40 }}
                    >
                        Create Link
                    </Button>
                </Box>

                <Divider sx={{ my: 2 }} />
                <Typography variant="subtitle2" gutterBottom>
                    Active & Revoked Links
                </Typography>

                <Box sx={{ border: 1, borderColor: "divider", borderRadius: 1 }}>
                    <PublicLinksList nodeId={node.id} />
                </Box>
            </DialogContent>
            <DialogActions>
                <Button onClick={onClose} disabled={isLoading}>
                    Close
                </Button>
            </DialogActions>
        </Dialog>
    );
}
