import { useMemo } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { CreateNewFolder as AddFolderIcon } from "@mui/icons-material";
import {
    Alert,
    Button,
    Box,
    TextField,
    Typography,
} from "@mui/material";
import { useCreateFolderMutation } from "../../services/storageApi";
import { getApiErrorMessage } from "../../utils/getApiErrorMessage";
import { createFolderFormSchema } from "./storageForm.schemas";

type CreateFolderFormValues = z.infer<typeof createFolderFormSchema>;

type CreateFolderSectionProps = {
    parentId: string | null;
};

export function CreateFolderSection({ parentId }: CreateFolderSectionProps) {
    const [createFolder, { isLoading, error }] = useCreateFolderMutation();

    const apiErrorMessage = useMemo(() => {
        return error ? getApiErrorMessage(error, "Failed to create folder.") : null;
    }, [error]);

    const {
        register,
        handleSubmit,
        reset,
        formState: { errors },
    } = useForm<CreateFolderFormValues>({
        resolver: zodResolver(createFolderFormSchema),
        defaultValues: { name: "" },
    });

    const onSubmit = async (data: CreateFolderFormValues) => {
        try {
            await createFolder({ name: data.name, parentId }).unwrap();
            reset();
        } catch (err) {
            // RTK Query 'error' state handles the UI. We just need to catch 
            // the unwrap throw to prevent unhandled promise rejections.
        }
    };

    return (
        <Box component="form" onSubmit={handleSubmit(onSubmit)} sx={{ display: "flex", alignItems: "flex-start", gap: 2 }}>
            <Box sx={{ display: "flex", flexDirection: "column" }}>
                <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                    <TextField
                        size="small"
                        placeholder="New folder name"
                        {...register("name")}
                        error={Boolean(errors.name)}
                        sx={{
                            minWidth: 200,
                            "& .MuiOutlinedInput-root": {
                                borderRadius: 2,
                                bgcolor: "white",
                            }
                        }}
                    />
                    <Button
                        type="submit"
                        variant="contained"
                        color="primary"
                        startIcon={<AddFolderIcon />}
                        disabled={isLoading}
                        sx={{
                            borderRadius: 2,
                            textTransform: "none",
                            fontWeight: 600,
                            boxShadow: "none",
                            "&:hover": { boxShadow: "0 2px 8px rgba(0,0,0,0.1)" }
                        }}
                    >
                        Create Folder
                    </Button>
                </Box>
                {errors.name && (
                    <Typography color="error" variant="caption" sx={{ mt: 0.5, ml: 1 }}>
                        {errors.name.message}
                    </Typography>
                )}
                {apiErrorMessage && (
                    <Alert severity="error" sx={{ mt: 1, py: 0, '& .MuiAlert-message': { py: 0.5 } }}>
                        {apiErrorMessage}
                    </Alert>
                )}
            </Box>
        </Box>
    );
}