import { useState } from "react";
import { Box, Typography, Alert, CircularProgress } from "@mui/material";
import { HistoryRounded } from "@mui/icons-material";
import { useGetRecentFilesQuery } from "@/services/recentApi";
import { getApiErrorMessage } from "@/utils/getApiErrorMessage";
import { DriveExplorerLayout } from "@/components/storage/DriveExplorerLayout";
import { DriveContentHeader } from "@/components/storage/DriveContentHeader";
import { DriveNodeList } from "@/components/storage/DriveNodeList";
import { DrivePagination } from "@/components/storage/DrivePagination";

export function RecentPage() {
    const [page, setPage] = useState(1);
    const limit = 20;

    const { data, isLoading, error } = useGetRecentFilesQuery({ page, limit });

    const items = data?.data.items ?? [];
    const total = data?.data.total ?? 0;
    const totalPages = data?.data.totalPages ?? 1;

    const errorMessage = error ? getApiErrorMessage(error, "Failed to load recent files.") : null;

    return (
        <DriveExplorerLayout
            content={
                <Box sx={{ display: "flex", flexDirection: "column", flex: 1, minHeight: 0 }}>
                    <Box sx={{ flexShrink: 0, mb: 1 }}>
                        <DriveContentHeader
                            title="Recent Files"
                            actions={undefined}
                            breadcrumbs={undefined}
                        />

                        {errorMessage && (
                            <Alert severity="error" sx={{ mb: 2 }}>{errorMessage}</Alert>
                        )}
                    </Box>

                    {isLoading ? (
                        <Box display="flex" justifyContent="center" alignItems="center" flex={1}>
                            <CircularProgress sx={{ color: "#6366f1" }} />
                        </Box>
                    ) : (
                        <>
                            <Box sx={{ flex: 1, minHeight: 0, overflow: "auto" }}>
                                {items.length > 0 ? (
                                    <DriveNodeList items={items} />
                                ) : (
                                    <Box
                                        sx={{
                                            display: "flex",
                                            flexDirection: "column",
                                            alignItems: "center",
                                            justifyContent: "center",
                                            height: "100%",
                                            color: "text.secondary",
                                            textAlign: "center"
                                        }}
                                    >
                                        <HistoryRounded sx={{ fontSize: 64, color: "#CBD5E1", mb: 2 }} />
                                        <Typography variant="h6" fontWeight={600} color="#475569">
                                            No recent activity
                                        </Typography>
                                        <Typography variant="body2" sx={{ maxWidth: 400, mt: 1 }}>
                                            Files you open, upload, or modify will automatically appear here.
                                        </Typography>
                                    </Box>
                                )}
                            </Box>

                            {items.length > 0 && (
                                <Box sx={{ flexShrink: 0 }}>
                                    <DrivePagination
                                        page={page}
                                        totalPages={totalPages}
                                        total={total}
                                        onChange={setPage}
                                    />
                                </Box>
                            )}
                        </>
                    )}
                </Box>
            }
        />
    );
}
