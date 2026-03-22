import { Alert, Box, CircularProgress, Stack, Typography } from "@mui/material";
import { useMemo, useState } from "react";
import { useGetTrashItemsQuery } from "../services/trashApi";
import { DrivePagination } from "../components/storage/DrivePagination";
import { TrashList } from "../components/trash/TrashList";
import {
    TrashSearchForm,
    type TrashSearchFormValues,
} from "../components/trash/TrashSearchForm";
import { RestoreAllDialog } from "../components/trash/RestoreAllDialog";
import { EmptyTrashDialog } from "../components/trash/EmptyTrashDialog";
import { getApiErrorMessage } from "../utils/getApiErrorMessage";
import type { TrashSortBy, TrashSortOrder } from "../types/trash";

type TrashFiltersState = {
    q?: string;
    sortBy: TrashSortBy;
    sortOrder: TrashSortOrder;
    type?: "FILE" | "FOLDER";
};

export function TrashPage() {
    const [page, setPage] = useState(1);
    const [errorMessage, setErrorMessage] = useState<string | null>(null);
    const [filters, setFilters] = useState<TrashFiltersState>({
        sortBy: "trashedAt",
        sortOrder: "desc",
    });

    const trashQuery = useGetTrashItemsQuery({
        page,
        limit: 20,
        q: filters.q,
        sortBy: filters.sortBy,
        sortOrder: filters.sortOrder,
        type: filters.type,
    });

    const items = trashQuery.data?.data.items ?? [];
    const total = trashQuery.data?.data.total ?? 0;
    const totalPages = trashQuery.data?.data.totalPages ?? 1;

    const queryErrorMessage = useMemo(() => {
        if (!trashQuery.error) {
            return null;
        }

        return getApiErrorMessage(trashQuery.error, "Failed to load trash items.");
    }, [trashQuery.error]);

    const formDefaultValues: TrashSearchFormValues = useMemo(
        () => ({
            q: filters.q ?? "",
            sortBy: filters.sortBy,
            sortOrder: filters.sortOrder,
            type: filters.type ?? "ALL",
        }),
        [filters]
    );

    const handleSubmitFilters = (values: TrashSearchFormValues) => {
        setPage(1);
        setFilters({
            q: values.q.trim().length > 0 ? values.q.trim() : undefined,
            sortBy: values.sortBy,
            sortOrder: values.sortOrder,
            type: values.type === "ALL" ? undefined : values.type,
        });
    };

    if (trashQuery.isLoading) {
        return (
            <Box display="flex" justifyContent="center" py={8}>
                <CircularProgress />
            </Box>
        );
    }

    return (
        <Box sx={{ height: "100%", overflowY: "auto" }}>
            <Box sx={{ p: { xs: 2, sm: 3, md: 4 }, maxWidth: 1200, mx: "auto" }}>
                <Stack spacing={3}>
                <Stack
                    direction={{ xs: "column", md: "row" }}
                    justifyContent="space-between"
                    alignItems={{ xs: "flex-start", md: "center" }}
                    spacing={2}
                >
                    <Stack spacing={0.5}>
                        <Typography variant="h4" fontWeight={700}>
                            Trash
                        </Typography>
                        <Typography color="text.secondary">
                            Items in trash will be permanently deleted after 30 days unless restored.
                        </Typography>
                    </Stack>

                    <Stack direction="row" spacing={2} alignSelf={{ xs: "flex-end", md: "auto" }}>
                        <RestoreAllDialog onError={setErrorMessage} />
                        <EmptyTrashDialog onError={setErrorMessage} />
                    </Stack>
                </Stack>

                {errorMessage ? <Alert severity="error">{errorMessage}</Alert> : null}
                {queryErrorMessage ? <Alert severity="error">{queryErrorMessage}</Alert> : null}

                <TrashSearchForm
                    defaultValues={formDefaultValues}
                    onSubmit={handleSubmitFilters}
                />

                <TrashList items={items} />

                {totalPages > 1 && (
                    <DrivePagination
                        page={page}
                        totalPages={totalPages}
                        total={total}
                        onChange={setPage}
                    />
                )}
                </Stack>
            </Box>
        </Box>
    );
}