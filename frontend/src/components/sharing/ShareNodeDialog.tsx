import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Button,
    TextField,
    Alert,
    Stack,
    Typography,
    Box,
    Divider,
} from "@mui/material";
import type { StorageNode } from "../../types/storage";
import { NodeSharesList } from "./NodeSharesList";
import { SharePermissionSelect } from "./SharePermissionSelect";
import { useCreateShareMutation } from "../../services/sharingApi";
import type { SharePermission } from "../../types/sharing";
import { getApiErrorMessage } from "../../utils/getApiErrorMessage";

const shareSchema = z.object({
    targetEmail: z.string().email("Valid email is required"),
    permission: z.enum(["VIEW", "EDIT"] as const),
});

type ShareFormValues = z.infer<typeof shareSchema>;

type ShareNodeDialogProps = {
    open: boolean;
    onClose: () => void;
    node: StorageNode;
};

export function ShareNodeDialog({ open, onClose, node }: ShareNodeDialogProps) {
    const [createShare, { isLoading, error }] = useCreateShareMutation();

    const {
        register,
        handleSubmit,
        reset,
        watch,
        setValue,
        formState: { errors },
    } = useForm<ShareFormValues>({
        resolver: zodResolver(shareSchema),
        defaultValues: { targetEmail: "", permission: "VIEW" },
    });

    const permission = watch("permission");

    const handleClose = () => {
        reset();
        onClose();
    };

    const onSubmit = async (data: ShareFormValues) => {
        try {
            await createShare({
                nodeId: node.id,
                email: data.targetEmail,
                permission: data.permission,
            }).unwrap();
            reset({ targetEmail: "", permission: "VIEW" });
        } catch (err) {
            // Error state handled below
        }
    };

    const apiError = error ? getApiErrorMessage(error, "Failed to share node") : null;

    const nodeLabel = node.type === "FOLDER" ? "Folder" : "File";

    return (
        <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
            <DialogTitle>Share {nodeLabel}</DialogTitle>
            <DialogContent>
                <Stack spacing={3} sx={{ mt: 1 }}>
                    <Box>
                        <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                            {node.name}
                        </Typography>
                        <Box component="form" onSubmit={handleSubmit(onSubmit)}>
                            <Stack direction="row" spacing={2} alignItems="flex-start">
                                <TextField
                                    autoFocus
                                    label="User Email"
                                    placeholder="Enter exact User Email to share with"
                                    fullWidth
                                    size="small"
                                    {...register("targetEmail")}
                                    error={Boolean(errors.targetEmail)}
                                    helperText={errors.targetEmail?.message}
                                    disabled={isLoading}
                                />
                                <SharePermissionSelect
                                    value={permission}
                                    onChange={(val: SharePermission) => setValue("permission", val)}
                                    disabled={isLoading}
                                />
                                <Button
                                    type="submit"
                                    variant="contained"
                                    disabled={isLoading}
                                    sx={{ height: 40 }}
                                >
                                    Share
                                </Button>
                            </Stack>
                        </Box>
                        {apiError && (
                            <Alert severity="error" sx={{ mt: 2 }}>
                                {apiError}
                            </Alert>
                        )}
                    </Box>

                    <Divider />

                    <Box>
                        <Typography variant="subtitle2" gutterBottom>
                            People with access
                        </Typography>
                        <NodeSharesList node={node} />
                    </Box>
                </Stack>
            </DialogContent>
            <DialogActions>
                <Button onClick={handleClose}>Done</Button>
            </DialogActions>
        </Dialog>
    );
}
