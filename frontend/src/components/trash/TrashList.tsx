import { Card, CardContent, List, Stack, Typography } from "@mui/material";
import type { TrashListItem } from "../../types/trash";
import { TrashRow } from "./TrashRow";

type TrashListProps = {
    items: TrashListItem[];
};

export function TrashList({ items }: TrashListProps) {
    if (items.length === 0) {
        return (
            <Card>
                <CardContent>
                    <Typography>No items found in trash.</Typography>
                </CardContent>
            </Card>
        );
    }

    return (
        <Card>
            <CardContent>
                <Stack spacing={1}>
                    <Typography variant="h6" fontWeight={600}>
                        Trash Items
                    </Typography>

                    <List disablePadding>
                        {items.map((item) => (
                            <TrashRow key={item.id} item={item} />
                        ))}
                    </List>
                </Stack>
            </CardContent>
        </Card>
    );
}