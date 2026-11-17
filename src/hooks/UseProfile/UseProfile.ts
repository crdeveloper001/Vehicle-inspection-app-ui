import { useState } from "react";
import type User from "../../interfaces/User";
import profileAPI from "../../API/ProfileAPI";

interface UseProfileReturn {
    editMode: boolean;
    formData: User;
    loading: boolean;
    error: string | null;
    handleChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
    handleEdit: () => void;
    handleSave: () => Promise<boolean>;
    handleCancel: () => void;
    handleReport: () => void;
    setEditMode: (mode: boolean) => void;
    setFormData: (data: User) => void;
    setLogOut: () => void;
}

const createFormData = (user: User): User => ({
    _id: user._id,
    name: user.name || "",
    lastName: user.lastName || "",
    email: user.email || "",
    phone: user.phone || "",
    userType: user.userType || "",
    password: user.password || "",
    IsProfileNew: user.IsProfileNew || false,
    IsPasswordChanged: user.IsPasswordChanged || false,
});

export const useProfile = (
    initialUser: User,
    onSave?: (data: User) => void
): UseProfileReturn => {
    const [editMode, setEditMode] = useState<boolean>(false);
    const [loading, setLoading] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);
    const [formData, setFormData] = useState<User>(() => createFormData(initialUser));
    const [savedData, setSavedData] = useState<User>(() => createFormData(initialUser));

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    const handleEdit = () => setEditMode(true);

    const handleCancel = () => {
        setFormData(savedData);
        setError(null);
        setEditMode(false);
    };

    const handleSave = async (): Promise<boolean> => {
        const id = formData._id;
        if (!id) {
            setError("Missing user ID");
            return false;
        }
        setLoading(true);
        setError(null);
        try {
            const profileData: Record<string, unknown> = {
                _id: formData._id,
                name: formData.name,
                lastName: formData.lastName,
                email: formData.email,
                phone: formData.phone,
                userType: formData.userType,
                password: formData.password,
                IsProfileNew: formData.IsProfileNew,
                IsPasswordChanged: formData.IsPasswordChanged,
            };
            await profileAPI.updateProfile(id.valueOf(), profileData);
            setSavedData(formData);
            setEditMode(false);
            onSave?.(formData);
            return true;
        } catch (err) {
            setError(err instanceof Error ? err.message : "Failed to save profile");
            return false;
        } finally {
            setLoading(false);
        }
    };

    const handleReport = () => {
        alert(
            "Please contact administrator to report any issues with your profile or the application itself. Dev email: crdevelopers506@gmail.com"
        );
    };
    const setLogOut = () => {
        if (formData.IsPasswordChanged) {
            sessionStorage.clear();
            window.location.href = "/";
        } else {
            alert("Please change your password before logging out for security reasons. If you are having trouble changing your password, please contact support at")
        }

    };

    return {
        editMode,
        formData,
        loading,
        error,
        handleChange,
        handleEdit,
        handleSave,
        handleCancel,
        handleReport,
        setEditMode,
        setFormData,
        setLogOut
    };
};
