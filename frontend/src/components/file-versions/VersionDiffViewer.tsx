import { Box, Typography } from "@mui/material";
import type { FileVersionDiffLine } from "../../types/fileVersions";

type VersionDiffViewerProps = {
    lines: FileVersionDiffLine[];
};

/**
 * Renders the diff array returned from the backend.
 * Uses a classic inline-diff style (green for added, red for removed, 
 * standard text for unchanged) aligned with Material UI aesthetics.
 */
export function VersionDiffViewer({ lines }: VersionDiffViewerProps) {
    if (!lines || lines.length === 0) {
        return (
            <Box sx={{ p: 4, textAlign: "center" }}>
                <Typography color="text.secondary">No differences found between these versions.</Typography>
            </Box>
        );
    }

    return (
        <Box 
            sx={{ 
                fontFamily: "'Fira Code', 'Roboto Mono', monospace", 
                fontSize: "0.85rem",
                bgcolor: "#fafafa",
                border: "1px solid #e2e8f0",
                borderRadius: 2,
                overflowX: "auto",
                whiteSpace: "pre-wrap",
                wordBreak: "break-all"
            }}
        >
            <Box component="table" sx={{ width: "100%", borderCollapse: "collapse" }}>
                <Box component="tbody">
                    {lines.map((line, index) => {
                        let bgColor = "transparent";
                        let textColor = "text.primary";
                        let prefix = "  ";
                        
                        // Style strictly according to diff type
                        if (line.type === "added") {
                            bgColor = "rgba(16, 185, 129, 0.1)"; // Emerald
                            textColor = "#059669";
                            prefix = "+ ";
                        } else if (line.type === "removed") {
                            bgColor = "rgba(239, 68, 68, 0.1)"; // Red
                            textColor = "#dc2626";
                            prefix = "- ";
                        }

                        return (
                            <Box 
                                component="tr" 
                                key={index} 
                                sx={{ 
                                    bgcolor: bgColor, 
                                    color: textColor,
                                    "&:hover": {
                                        bgcolor: line.type === 'unchanged' ? "rgba(0,0,0,0.02)" : bgColor
                                    }
                                }}
                            >
                                <Box 
                                    component="td" 
                                    sx={{ 
                                        width: "1%", 
                                        minWidth: 40,
                                        pr: 2, 
                                        pl: 1,
                                        py: 0.25, 
                                        color: "text.disabled", 
                                        textAlign: "right",
                                        userSelect: "none",
                                        borderRight: "1px solid #e2e8f0"
                                    }}
                                >
                                    {line.fromLineNumber || ''}
                                </Box>
                                <Box 
                                    component="td" 
                                    sx={{ 
                                        width: "1%", 
                                        minWidth: 40,
                                        pr: 2, 
                                        pl: 1,
                                        py: 0.25, 
                                        color: "text.disabled", 
                                        textAlign: "right",
                                        userSelect: "none",
                                        borderRight: "1px solid #e2e8f0"
                                    }}
                                >
                                    {line.toLineNumber || ''}
                                </Box>
                                <Box 
                                    component="td" 
                                    sx={{ 
                                        px: 2, 
                                        py: 0.25, 
                                        fontWeight: line.type !== 'unchanged' ? 500 : 400 
                                    }}
                                >
                                    <span style={{ userSelect: "none", marginRight: "8px", opacity: 0.5 }}>{prefix}</span>
                                    {line.content || " "}
                                </Box>
                            </Box>
                        );
                    })}
                </Box>
            </Box>
        </Box>
    );
}
