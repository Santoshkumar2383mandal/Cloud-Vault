import { Stack, Box, Typography } from "@mui/material";
import type { FileVersionListItem } from "../../types/fileVersions";
import { VersionRow } from "./VersionRow";

type VersionListProps = {
    versions: FileVersionListItem[];
    nodeAccess?: "OWNER" | "EDIT" | "VIEW";
    nodeId: string;
    selectedVersionIds: Set<string>;
    onToggleSelect: (versionId: string) => void;
    isDiffSupported: boolean;
};

export function VersionList({ 
    versions, 
    nodeAccess, 
    nodeId, 
    selectedVersionIds, 
    onToggleSelect, 
    isDiffSupported 
}: VersionListProps) {
    return (
        <Box sx={{ border: "1px solid #f1f5f9", borderRadius: 2, overflow: "hidden" }}>
            {/* Header */}
            <Box 
                sx={{ 
                    display: "flex", 
                    alignItems: "center", 
                    px: 2, 
                    py: 1.5, 
                    bgcolor: "rgba(248, 250, 252, 0.8)",
                    borderBottom: "1px solid #f1f5f9" 
                }}
            >
                {isDiffSupported && (
                    <Box sx={{ width: 42 }} /> // Checkbox placeholder
                )}
                <Typography variant="caption" fontWeight={600} color="text.secondary" sx={{ flex: 1 }}>
                    Version Date
                </Typography>
                <Typography variant="caption" fontWeight={600} color="text.secondary" sx={{ flex: 1.5, display: { xs: 'none', sm: 'block' } }}>
                    Uploader
                </Typography>
                <Typography variant="caption" fontWeight={600} color="text.secondary" sx={{ width: 80, textAlign: "right" }}>
                    Size
                </Typography>
                <Box sx={{ width: 100 }} />
            </Box>

            {/* List */}
            <Stack divider={<Box sx={{ height: "1px", bgcolor: "#f1f5f9" }} />}>
                {versions.map((version) => (
                    <VersionRow
                        key={version.id}
                        version={version}
                        nodeAccess={nodeAccess}
                        nodeId={nodeId}
                        isSelected={selectedVersionIds.has(version.id)}
                        onToggleSelect={() => onToggleSelect(version.id)}
                        showCheckbox={isDiffSupported}
                    />
                ))}
            </Stack>
        </Box>
    );
}
