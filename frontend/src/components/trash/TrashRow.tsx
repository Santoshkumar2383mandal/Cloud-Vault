import { DescriptionOutlined, FolderOutlined } from "@mui/icons-material";
import {
    Alert,
    Chip,
    ListItem,
    ListItemIcon,
    ListItemText,
    Stack,
    Typography,
} from "@mui/material";
import { useMemo, useState } from "react";
import type { TrashListItem } from "../../types/trash";
import { RestoreButton } from "./RestoreButton";

type TrashRowProps = {
    item: TrashListItem;
};

function formatDateTime(value: string | null): string {
    if (!value) {
        return "—";
    }

    return new Date(value).toLocaleString();
}

export function TrashRow({ item }: TrashRowProps) {
    const [errorMessage, setErrorMessage] = useState<string | null>(null);

    const secondaryText = useMemo(() => {
        const trashedText = `Trashed: ${formatDateTime(item.trashedAt)}`;
        const purgeText = `Auto purge: ${formatDateTime(item.purgeAt)}`;
        return `${trashedText} • ${purgeText}`;
    }, [item.purgeAt, item.trashedAt]);

    return (
        <Stack spacing={1}>
            {errorMessage ? <Alert severity="error">{errorMessage}</Alert> : null}

            <ListItem
                divider
                secondaryAction={
                    <RestoreButton
                        nodeId={item.id}
                        onError={setErrorMessage}
                    />
                }
            >
                <ListItemIcon>
                    {item.type === "FOLDER" ? <FolderOutlined /> : <DescriptionOutlined />}
                </ListItemIcon>

                <ListItemText
                    primary={
                        <Stack direction="row" spacing={1} alignItems="center">
                            <Typography variant="body1">{item.name}</Typography>
                            <Chip
                                size="small"
                                label={item.type === "FOLDER" ? "Folder" : "File"}
                            />
                        </Stack>
                    }
                    secondary={secondaryText}
                />
            </ListItem>
        </Stack>
    );
}