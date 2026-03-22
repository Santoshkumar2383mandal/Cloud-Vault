import { RestoreFromTrash } from "@mui/icons-material";
import { Button } from "@mui/material";
import { useRestoreTrashItemMutation } from "../../services/trashApi";
import { getApiErrorMessage } from "../../utils/getApiErrorMessage";

type RestoreButtonProps = {
    nodeId: string;
    onError: (message: string) => void;
};

export function RestoreButton({ nodeId, onError }: RestoreButtonProps) {
    const [restoreTrashItem, { isLoading }] = useRestoreTrashItemMutation();

    const handleRestore = async () => {
        try {
            await restoreTrashItem(nodeId).unwrap();
        } catch (error) {
            onError(getApiErrorMessage(error, "Failed to restore trash item."));
        }
    };

    return (
        <Button
            size="small"
            variant="outlined"
            startIcon={<RestoreFromTrash />}
            onClick={handleRestore}
            disabled={isLoading}
        >
            Restore
        </Button>
    );
}