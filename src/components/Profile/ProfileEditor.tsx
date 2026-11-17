import { useState } from "react";
import {
    Alert,
    Avatar,
    Box,
    Button,
    Chip,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    Divider,
    InputAdornment,
    Paper,
    Stack,
    TextField,
    Typography,
} from "@mui/material";
import {
    Badge,
    CheckCircle,
    Email,
    Lock,
    Person,
    Phone,
    Security,
} from "@mui/icons-material";

import type User from "../../interfaces/User";
import { useProfile } from "../../hooks/UseProfile/UseProfile";

interface MyProfileProps {
    user: User;
    onSave?: (data: User) => void;
}

const MyProfileEditor: React.FC<MyProfileProps> = ({ user, onSave }) => {
    const {
        editMode,
        formData,
        loading,
        error,
        handleChange,
        handleEdit,
        handleSave,
        handleCancel,
        handleReport,
        setFormData,
        setLogOut,
    } = useProfile(user, onSave);

    const [showSuccess, setShowSuccess] = useState(false);
    const [showPasswordModal, setShowPasswordModal] = useState(false);
    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [passwordError, setPasswordError] = useState("");
    const [passwordChangedThisSession, setPasswordChangedThisSession] = useState(false);

    const handlePasswordChange = () => {
        if (!newPassword || !confirmPassword) {
            setPasswordError("Both fields are required");
            return;
        }
        if (newPassword !== confirmPassword) {
            setPasswordError("Passwords do not match");
            return;
        }
        if (newPassword.length < 8) {
            setPasswordError("Password must be at least 8 characters");
            return;
        }

        setFormData({
            ...formData,
            password: newPassword,
            IsPasswordChanged: true,
        });
        setPasswordChangedThisSession(true);
        setShowPasswordModal(false);
        setNewPassword("");
        setConfirmPassword("");
        setPasswordError("");
    };

    const handleCancelPassword = () => {
        setNewPassword("");
        setConfirmPassword("");
        setPasswordError("");
        setShowPasswordModal(false);
    };

    const handleOpenPasswordModal = () => {
        if (!editMode) {
            handleEdit();
        }
        setShowPasswordModal(true);
    };

    const handleSaveProfile = async () => {
        if (await handleSave()) {
            setShowSuccess(true);
        }
    };

    const handleDiscardChanges = () => {
        handleCancel();
        setPasswordChangedThisSession(false);
    };

    const handleCloseSuccess = () => {
        setShowSuccess(false);
        if (passwordChangedThisSession) {
            setLogOut();
        } else {
            setPasswordChangedThisSession(false);
        }
    };

    const initials = [formData.name, formData.lastName]
        .map((part) => part?.trim().charAt(0))
        .filter(Boolean)
        .join("")
        .toUpperCase();

    return (
        <Box
            sx={{
                width: "100%",
                maxWidth: 1080,
                mx: "auto",
                display: "grid",
                gap: 2.5,
                pb: 3,
            }}
        >
            <Paper
                elevation={0}
                sx={{
                    p: { xs: 2.5, sm: 3 },
                    border: 1,
                    borderColor: "divider",
                    borderRadius: 3,
                }}
            >
                <Stack
                    direction={{ xs: "column", sm: "row" }}
                    spacing={2}
                    alignItems={{ xs: "stretch", sm: "center" }}
                    justifyContent="space-between"
                >
                    <Stack direction="row" spacing={2} alignItems="center" minWidth={0}>
                        <Avatar
                            sx={{
                                width: 60,
                                height: 60,
                                bgcolor: "primary.main",
                                fontSize: 22,
                                fontWeight: 700,
                            }}
                        >
                            {initials || <Person />}
                        </Avatar>
                        <Box minWidth={0}>
                            <Typography variant="h5" fontWeight={700} noWrap>
                                {formData.name} {formData.lastName}
                            </Typography>
                            <Typography color="text.secondary" variant="body2" noWrap>
                                {formData.email}
                            </Typography>
                            <Stack direction="row" spacing={1} alignItems="center" mt={1}>
                                <Chip
                                    size="small"
                                    icon={<Badge />}
                                    label={formData.userType || "Account"}
                                    variant="outlined"
                                />
                                <Typography variant="caption" color="text.secondary" noWrap>
                                    ID: {formData._id || "Not available"}
                                </Typography>
                            </Stack>
                        </Box>
                    </Stack>

                    {!editMode && (
                        <Button
                            variant="contained"
                            startIcon={<Person />}
                            onClick={handleEdit}
                            sx={{ alignSelf: { xs: "stretch", sm: "center" } }}
                        >
                            Edit profile
                        </Button>
                    )}
                </Stack>
            </Paper>

            {error && <Alert severity="error">{error}</Alert>}

            <Box
                sx={{
                    display: "grid",
                    gridTemplateColumns: { xs: "1fr", md: "minmax(0, 1.7fr) minmax(270px, 1fr)" },
                    gap: 2.5,
                    alignItems: "start",
                }}
            >
                <Paper
                    component="section"
                    elevation={0}
                    sx={{ border: 1, borderColor: "divider", borderRadius: 3, overflow: "hidden" }}
                >
                    <Box sx={{ p: { xs: 2.5, sm: 3 } }}>
                        <Typography variant="h6" fontWeight={700}>
                            Personal information
                        </Typography>
                        <Typography variant="body2" color="text.secondary" mt={0.5} mb={2.5}>
                            Keep your contact details up to date.
                        </Typography>

                        <Box
                            sx={{
                                display: "grid",
                                gridTemplateColumns: { xs: "1fr", sm: "repeat(2, minmax(0, 1fr))" },
                                gap: 2,
                            }}
                        >
                            <TextField
                                label="First name"
                                name="name"
                                value={formData.name}
                                onChange={handleChange}
                                disabled={!editMode}
                                fullWidth
                                size="small"
                                autoComplete="given-name"
                                slotProps={{
                                    input: {
                                        startAdornment: (
                                            <InputAdornment position="start"><Person fontSize="small" /></InputAdornment>
                                        ),
                                    },
                                }}
                            />
                            <TextField
                                label="Last name"
                                name="lastName"
                                value={formData.lastName}
                                onChange={handleChange}
                                disabled={!editMode}
                                fullWidth
                                size="small"
                                autoComplete="family-name"
                                slotProps={{
                                    input: {
                                        startAdornment: (
                                            <InputAdornment position="start"><Person fontSize="small" /></InputAdornment>
                                        ),
                                    },
                                }}
                            />
                            <TextField
                                label="Email address"
                                name="email"
                                type="email"
                                value={formData.email}
                                onChange={handleChange}
                                disabled={!editMode}
                                fullWidth
                                size="small"
                                autoComplete="email"
                                slotProps={{
                                    input: {
                                        startAdornment: (
                                            <InputAdornment position="start"><Email fontSize="small" /></InputAdornment>
                                        ),
                                    },
                                }}
                            />
                            <TextField
                                label="Phone number"
                                name="phone"
                                type="tel"
                                value={formData.phone}
                                onChange={handleChange}
                                disabled={!editMode}
                                fullWidth
                                size="small"
                                autoComplete="tel"
                                slotProps={{
                                    input: {
                                        startAdornment: (
                                            <InputAdornment position="start"><Phone fontSize="small" /></InputAdornment>
                                        ),
                                    },
                                }}
                            />
                        </Box>
                    </Box>

                    {editMode && (
                        <>
                            <Divider />
                            <Stack
                                direction={{ xs: "column-reverse", sm: "row" }}
                                justifyContent="flex-end"
                                spacing={1.5}
                                sx={{ p: 2.5 }}
                            >
                                <Button variant="outlined" onClick={handleDiscardChanges} disabled={loading}>
                                    Discard changes
                                </Button>
                                <Button
                                    variant="contained"
                                    onClick={handleSaveProfile}
                                    disabled={loading}
                                >
                                    {loading ? "Saving..." : "Save changes"}
                                </Button>
                            </Stack>
                        </>
                    )}
                </Paper>

                <Paper
                    component="section"
                    elevation={0}
                    sx={{ border: 1, borderColor: "divider", borderRadius: 3, p: { xs: 2.5, sm: 3 } }}
                >
                    <Stack direction="row" spacing={1.25} alignItems="center" mb={2}>
                        <Security color="primary" />
                        <Typography variant="h6" fontWeight={700}>
                            Account & security
                        </Typography>
                    </Stack>

                    <Stack spacing={1.75}>
                        <Box>
                            <Typography variant="caption" color="text.secondary">
                                Account type
                            </Typography>
                            <Typography variant="body2" fontWeight={600}>
                                {formData.userType || "Not specified"}
                            </Typography>
                        </Box>
                        <Box>
                            <Typography variant="caption" color="text.secondary">
                                Profile status
                            </Typography>
                            <Typography variant="body2" fontWeight={600}>
                                {formData.IsProfileNew ? "New profile" : "Established"}
                            </Typography>
                        </Box>
                        <Box>
                            <Typography variant="caption" color="text.secondary">
                                Password
                            </Typography>
                            <Stack direction="row" spacing={0.75} alignItems="center">
                                <CheckCircle
                                    fontSize="small"
                                    color={formData.IsPasswordChanged ? "success" : "disabled"}
                                />
                                <Typography variant="body2" fontWeight={600}>
                                    {formData.IsPasswordChanged ? "Changed" : "Not changed"}
                                </Typography>
                            </Stack>
                        </Box>

                        <Divider />

                        <Button
                            variant="outlined"
                            startIcon={<Lock />}
                            onClick={handleOpenPasswordModal}
                            fullWidth
                        >
                            Change password
                        </Button>
                        <Button
                            variant="text"
                            onClick={handleReport}
                            fullWidth
                        >
                            Report a problem
                        </Button>
                    </Stack>
                </Paper>
            </Box>

            <Dialog
                open={showPasswordModal}
                onClose={handleCancelPassword}
                fullWidth
                maxWidth="xs"
            >
                <DialogTitle>Change password</DialogTitle>
                <DialogContent>
                    <Typography variant="body2" color="text.secondary" mb={1}>
                        Choose a password with at least 8 characters.
                    </Typography>
                    {passwordError && <Alert severity="error" sx={{ mb: 2 }}>{passwordError}</Alert>}
                    <TextField
                        label="New password"
                        type="password"
                        value={newPassword}
                        onChange={(event) => {
                            setNewPassword(event.target.value);
                            setPasswordError("");
                        }}
                        fullWidth
                        margin="normal"
                        autoComplete="new-password"
                        slotProps={{
                            input: {
                                startAdornment: (
                                    <InputAdornment position="start"><Lock fontSize="small" /></InputAdornment>
                                ),
                            },
                        }}
                    />
                    <TextField
                        label="Confirm new password"
                        type="password"
                        value={confirmPassword}
                        onChange={(event) => {
                            setConfirmPassword(event.target.value);
                            setPasswordError("");
                        }}
                        fullWidth
                        margin="normal"
                        autoComplete="new-password"
                        slotProps={{
                            input: {
                                startAdornment: (
                                    <InputAdornment position="start"><Lock fontSize="small" /></InputAdornment>
                                ),
                            },
                        }}
                    />
                </DialogContent>
                <DialogActions sx={{ px: 3, pb: 2 }}>
                    <Button onClick={handleCancelPassword}>Cancel</Button>
                    <Button onClick={handlePasswordChange} variant="contained">
                        Continue
                    </Button>
                </DialogActions>
            </Dialog>

            <Dialog
                open={showSuccess}
                onClose={handleCloseSuccess}
                fullWidth
                maxWidth="xs"
            >
                <DialogTitle>
                    {passwordChangedThisSession ? "Password updated" : "Profile updated"}
                </DialogTitle>
                <DialogContent>
                    <Typography>
                        {passwordChangedThisSession
                            ? "Your changes are saved. Sign in again with your new password."
                            : "Your profile changes have been saved successfully."}
                    </Typography>
                </DialogContent>
                <DialogActions>
                    <Button
                        variant="contained"
                        onClick={handleCloseSuccess}
                    >
                        {passwordChangedThisSession ? "Sign in again" : "Done"}
                    </Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
};

export default MyProfileEditor;
