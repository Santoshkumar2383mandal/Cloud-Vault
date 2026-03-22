import { useEffect } from "react";
import { Controller, useForm } from "react-hook-form";
import ReactSelect from "react-select";
import {
    Button,
    Card,
    CardContent,
    FormControl,
    Grid,
    Stack,
    TextField,
    Typography,
} from "@mui/material";
import type { NodeType } from "../../types/storage";
import type { TrashSortBy, TrashSortOrder } from "../../types/trash";

export type TrashSearchFormValues = {
    q: string;
    sortBy: TrashSortBy;
    sortOrder: TrashSortOrder;
    type: NodeType | "ALL";
};

type TrashSearchFormProps = {
    defaultValues: TrashSearchFormValues;
    onSubmit: (values: TrashSearchFormValues) => void;
};

const TYPE_OPTIONS = [
    { value: "ALL", label: "All" },
    { value: "FILE", label: "Files" },
    { value: "FOLDER", label: "Folders" },
];

const SORT_BY_OPTIONS = [
    { value: "trashedAt", label: "Trashed date" },
    { value: "name", label: "Name" },
    { value: "purgeAt", label: "Auto purge date" },
];

const SORT_ORDER_OPTIONS = [
    { value: "desc", label: "Descending" },
    { value: "asc", label: "Ascending" },
];

export function TrashSearchForm({ defaultValues, onSubmit }: TrashSearchFormProps) {
    const { control, handleSubmit, reset } = useForm<TrashSearchFormValues>({
        defaultValues,
        mode: "onSubmit",
    });

    useEffect(() => {
        reset(defaultValues);
    }, [defaultValues, reset]);

    return (
        <Card>
            <CardContent>
                <form onSubmit={handleSubmit(onSubmit)}>
                    <Stack spacing={2}>
                        <Grid container spacing={2} alignItems="flex-end">
                            <Grid size={{ xs: 12, md: 5 }}>
                                <Controller
                                    name="q"
                                    control={control}
                                    render={({ field }) => (
                                        <TextField
                                            {...field}
                                            fullWidth
                                            label="Search trash"
                                            placeholder="Search by file or folder name"
                                        />
                                    )}
                                />
                            </Grid>

                            <Grid size={{ xs: 12, sm: 4, md: 2.5 }}>
                                <Controller
                                    name="type"
                                    control={control}
                                    render={({ field }) => (
                                        <FormControl fullWidth>
                                            <Typography variant="caption" color="text.secondary" sx={{ mb: 0.5 }}>Type</Typography>
                                            <ReactSelect
                                                options={TYPE_OPTIONS}
                                                value={TYPE_OPTIONS.find((o) => o.value === field.value)}
                                                onChange={(option) => {
                                                    if (option) field.onChange(option.value);
                                                }}
                                                menuPortalTarget={document.body}
                                                styles={{ menuPortal: (base) => ({ ...base, zIndex: 9999 }) }}
                                            />
                                        </FormControl>
                                    )}
                                />
                            </Grid>

                            <Grid size={{ xs: 12, sm: 4, md: 2.5 }}>
                                <Controller
                                    name="sortBy"
                                    control={control}
                                    render={({ field }) => (
                                        <FormControl fullWidth>
                                            <Typography variant="caption" color="text.secondary" sx={{ mb: 0.5 }}>Sort by</Typography>
                                            <ReactSelect
                                                options={SORT_BY_OPTIONS}
                                                value={SORT_BY_OPTIONS.find((o) => o.value === field.value)}
                                                onChange={(option) => {
                                                    if (option) field.onChange(option.value);
                                                }}
                                                menuPortalTarget={document.body}
                                                styles={{ menuPortal: (base) => ({ ...base, zIndex: 9999 }) }}
                                            />
                                        </FormControl>
                                    )}
                                />
                            </Grid>

                            <Grid size={{ xs: 12, sm: 4, md: 2 }}>
                                <Controller
                                    name="sortOrder"
                                    control={control}
                                    render={({ field }) => (
                                        <FormControl fullWidth>
                                            <Typography variant="caption" color="text.secondary" sx={{ mb: 0.5 }}>Order</Typography>
                                            <ReactSelect
                                                options={SORT_ORDER_OPTIONS}
                                                value={SORT_ORDER_OPTIONS.find((o) => o.value === field.value)}
                                                onChange={(option) => {
                                                    if (option) field.onChange(option.value);
                                                }}
                                                menuPortalTarget={document.body}
                                                styles={{ menuPortal: (base) => ({ ...base, zIndex: 9999 }) }}
                                            />
                                        </FormControl>
                                    )}
                                />
                            </Grid>
                        </Grid>

                        <Stack direction="row" justifyContent="flex-end">
                            <Button type="submit" variant="contained">
                                Apply
                            </Button>
                        </Stack>
                    </Stack>
                </form>
            </CardContent>
        </Card>
    );
}