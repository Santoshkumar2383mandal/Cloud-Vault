import { IconButton, Tooltip } from "@mui/material";
import { Star, StarOutline } from "@mui/icons-material";
import {
    useGetStarStatusQuery,
    useStarNodeMutation,
    useUnstarNodeMutation,
} from "../../services/starredApi";
import { getApiErrorMessage } from "../../utils/getApiErrorMessage";

type StarToggleProps = {
    nodeId: string;
    initialIsStarred?: boolean;
    onError?: (error: string) => void;
};

/**
 * A reusable star toggle component (handles its own API state).
 * - Queries exact star status.
 * - Mutates via RTK Query to star/unstar.
 * - Handles optimistic-like quick toggles but actual state relies on API response.
 */
export function StarToggle({ nodeId, initialIsStarred = false, onError }: StarToggleProps) {
    // Only fetch status if we didn't receive an initial "isStarred" assumption
    const { data: statusData, isLoading } = useGetStarStatusQuery(nodeId, {
        skip: initialIsStarred !== undefined,
    });

    const isStarred = initialIsStarred !== undefined
        ? initialIsStarred
        : statusData?.data?.isStarred ?? false;

    const [starNode, { isLoading: isStarring }] = useStarNodeMutation();
    const [unstarNode, { isLoading: isUnstarring }] = useUnstarNodeMutation();

    const disabled = isLoading || isStarring || isUnstarring;

    const handleToggle = async (e: React.MouseEvent) => {
        e.stopPropagation();
        e.preventDefault();

        if (disabled) return;

        try {
            if (isStarred) {
                await unstarNode(nodeId).unwrap();
            } else {
                await starNode(nodeId).unwrap();
            }
        } catch (error) {
            const message = getApiErrorMessage(error, "Failed to update star status");
            if (onError) {
                onError(message);
            }
        }
    };

    return (
        <Tooltip title={isStarred ? "Unstar" : "Star item"}>
            <IconButton
                onClick={handleToggle}
                disabled={disabled}
                size="small"
                sx={{
                    color: isStarred ? "#F59E0B" : "inherit",
                    "&:hover": {
                        color: "#F59E0B",
                        bgcolor: "rgba(245, 158, 11, 0.08)",
                    },
                }}
            >
                {isStarred ? <Star fontSize="small" /> : <StarOutline fontSize="small" />}
            </IconButton>
        </Tooltip>
    );
}
