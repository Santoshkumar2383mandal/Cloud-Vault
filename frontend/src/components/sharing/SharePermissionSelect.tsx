import ReactSelect from "react-select";
import type { SharePermission } from "../../types/sharing";

type SharePermissionSelectProps = {
    value: SharePermission;
    onChange: (newPermission: SharePermission) => void;
    disabled?: boolean;
};

const OPTIONS = [
    { value: "VIEW", label: "Viewer" },
    { value: "EDIT", label: "Editor" },
];

export function SharePermissionSelect({ value, onChange, disabled = false }: SharePermissionSelectProps) {
    const selectedOption = OPTIONS.find(o => o.value === value);

    return (
        <ReactSelect
            isDisabled={disabled}
            options={OPTIONS}
            value={selectedOption}
            onChange={(option) => {
                if (option) onChange(option.value as SharePermission);
            }}
            menuPortalTarget={document.body}
            styles={{
                container: (base) => ({ ...base, minWidth: 120 }),
                menuPortal: (base) => ({ ...base, zIndex: 9999 }),
            }}
        />
    );
}
