import { useState, type FormEvent } from "react";
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Container,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  InputAdornment,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Paper,
  TextField,
  Typography,
} from "@mui/material";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import EmailOutlinedIcon from "@mui/icons-material/EmailOutlined";
import FactCheckOutlinedIcon from "@mui/icons-material/FactCheckOutlined";
import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";
import LockOutlinedIcon from "@mui/icons-material/LockOutlined";
import PictureAsPdfOutlinedIcon from "@mui/icons-material/PictureAsPdfOutlined";
import SupportAgentOutlinedIcon from "@mui/icons-material/SupportAgentOutlined";
import VisibilityIcon from "@mui/icons-material/Visibility";
import VisibilityOffIcon from "@mui/icons-material/VisibilityOff";

import logo from "../assets/logo-removebg-preview.png";
import { useAuthentication } from "../hooks/UseAuthentication/UseAuthentication";

const appFeatures = [
  "Inspección de motor, luces y estado general",
  "Informes profesionales y generación de PDF",
  "Envío de resultados por WhatsApp y correo",
];

const loginFieldSx = {
  "& .MuiOutlinedInput-root": {
    borderRadius: 2,
    backgroundColor: "#fff",
  },
  "& .MuiOutlinedInput-notchedOutline": { borderColor: "#b8c2ce" },
  "& .MuiOutlinedInput-root:hover .MuiOutlinedInput-notchedOutline": {
    borderColor: "#64748b",
  },
  "& .MuiOutlinedInput-root.Mui-focused .MuiOutlinedInput-notchedOutline": {
    borderColor: "#142238",
    borderWidth: 2,
  },
  "& .MuiInputLabel-root:not(.Mui-error), & .MuiInputLabel-root.Mui-focused:not(.Mui-error)":
    { color: "#111827" },
  "& .MuiInputBase-input": { color: "#111827" },
  "& input:-webkit-autofill, & input:-webkit-autofill:hover, & input:-webkit-autofill:focus, & input:-webkit-autofill:active":
    {
      WebkitBoxShadow: "0 0 0 1000px #fff inset",
      WebkitTextFillColor: "#111827",
      caretColor: "#111827",
      transition: "background-color 9999s ease-out 0s",
    },
};

export default function Login() {
  const [open, setOpen] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const {
    email,
    password,
    loading,
    error,
    setEmail,
    setPassword,
    login,
  } = useAuthentication();

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void login();
  };

  return (
    <Box
      component="main"
      sx={{
        minHeight: "100vh",
        display: "grid",
        placeItems: "center",
        p: { xs: 0, md: 3 },
        background:
          "radial-gradient(ellipse at 12% 12%, rgba(35, 75, 121, .38), transparent 38%), #0b1424",
      }}
    >
      <Container maxWidth="lg" disableGutters sx={{ maxWidth: { lg: 1120 } }}>
        <Paper
          elevation={0}
          sx={{
            minHeight: { xs: "100vh", md: 680 },
            display: "grid",
            gridTemplateColumns: { xs: "1fr", md: "1.05fr .95fr" },
            overflow: "hidden",
            borderRadius: { xs: 0, md: 4 },
            bgcolor: "#fff",
            boxShadow: { md: "0 30px 90px rgba(0, 0, 0, .28)" },
          }}
        >
          <Box
            component="section"
            aria-label="Acceso al sistema de inspección vehicular"
            sx={{
              position: "relative",
              display: { xs: "none", md: "flex" },
              flexDirection: "column",
              justifyContent: "space-between",
              overflow: "hidden",
              p: { md: 5, lg: 6 },
              color: "#fff",
              background:
                "radial-gradient(ellipse at 18% 80%, rgba(222, 42, 67, .2), transparent 38%), linear-gradient(145deg, #10243d 0%, #091323 76%)",
              "&::after": {
                content: '""',
                position: "absolute",
                width: 360,
                height: 360,
                right: -210,
                top: -190,
                border: "1px solid rgba(255,255,255,.1)",
                borderRadius: "50%",
                boxShadow:
                  "0 0 0 36px rgba(255,255,255,.025), 0 0 0 72px rgba(255,255,255,.02)",
                pointerEvents: "none",
              },
            }}
          >
            <Box sx={{ position: "relative", zIndex: 1 }}>
              <Box
                component="img"
                src={logo}
                alt="Logo de la empresa"
                sx={{
                  display: "block",
                  width: 176,
                  height: 176,
                  objectFit: "contain",
                  mb: 3,
                  ml: -1.5,
                }}
              />
              <Typography
                variant="overline"
                sx={{
                  color: "#f6b83f",
                  fontWeight: 800,
                  letterSpacing: ".16em",
                }}
              >
                INSPECCIÓN VEHICULAR
              </Typography>
              <Typography
                component="h1"
                sx={{
                  mt: 1,
                  maxWidth: 430,
                  fontSize: { md: 34, lg: 40 },
                  fontWeight: 750,
                  lineHeight: 1.15,
                  letterSpacing: "-.035em",
                }}
              >
                Confianza y claridad en cada diagnóstico.
              </Typography>
              <Typography
                sx={{
                  mt: 2,
                  maxWidth: 410,
                  color: "rgba(255,255,255,.7)",
                  fontSize: 16,
                  lineHeight: 1.7,
                }}
              >
                Gestiona inspecciones, clientes e informes desde un solo lugar.
              </Typography>
            </Box>

            <Box
              sx={{
                position: "relative",
                zIndex: 1,
                display: "grid",
                gap: 1.5,
                p: 2.5,
                border: "1px solid rgba(255,255,255,.12)",
                borderRadius: 3,
                bgcolor: "rgba(255,255,255,.045)",
                backdropFilter: "blur(10px)",
              }}
            >
              {[
                {
                  Icon: FactCheckOutlinedIcon,
                  text: "Revisiones ordenadas y detalladas",
                },
                {
                  Icon: PictureAsPdfOutlinedIcon,
                  text: "Informes listos para compartir",
                },
                {
                  Icon: SupportAgentOutlinedIcon,
                  text: "Atención cercana y profesional",
                },
              ].map(({ Icon, text }) => (
                <Box key={text} sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                  <Icon sx={{ color: "#f6b83f", fontSize: 21 }} />
                  <Typography sx={{ color: "rgba(255,255,255,.86)", fontSize: 14 }}>
                    {text}
                  </Typography>
                </Box>
              ))}
            </Box>
          </Box>

          <Box
            component="section"
            aria-labelledby="login-title"
            sx={{
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              px: { xs: 3, sm: 6, md: 5, lg: 7 },
              py: { xs: 5, md: 7 },
              bgcolor: "#fff",
            }}
          >
            <Box
              sx={{
                display: { xs: "flex", md: "none" },
                alignItems: "center",
                justifyContent: "center",
                mb: 3,
              }}
            >
              <Box
                component="img"
                src={logo}
                alt="Logo de la empresa"
                sx={{ width: 144, height: 144, objectFit: "contain" }}
              />
            </Box>

            <Box sx={{ display: "flex", alignItems: "flex-start", gap: 1 }}>
              <Box sx={{ flex: 1 }}>
                <Typography
                  id="login-title"
                  component="h2"
                  sx={{
                    color: "#142238",
                    fontSize: { xs: 27, sm: 30 },
                    fontWeight: 750,
                    letterSpacing: "-.035em",
                  }}
                >
                  Bienvenido
                </Typography>
                <Typography sx={{ mt: 1, color: "#697586", fontSize: 15 }}>
                  Administra inspecciones e informes desde un solo lugar.
                </Typography>
              </Box>
              <IconButton
                aria-label="Información sobre la aplicación"
                onClick={() => setOpen(true)}
                sx={{
                  mt: 0.25,
                  color: "#53657d",
                  border: "1px solid #e4e9ef",
                }}
              >
                <InfoOutlinedIcon fontSize="small" />
              </IconButton>
            </Box>

            <Box component="form" onSubmit={handleSubmit} sx={{ mt: 4 }}>
              {error && (
                <Alert severity="error" role="alert" sx={{ mb: 2.5, borderRadius: 2 }}>
                  {error}
                </Alert>
              )}

              <TextField
                fullWidth
                id="email"
                name="email"
                label="Correo electrónico"
                type="email"
                autoComplete="email"
                autoFocus
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                disabled={loading}
                slotProps={{ inputLabel: { shrink: true } }}
                sx={{ ...loginFieldSx, mb: 2.25 }}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <EmailOutlinedIcon sx={{ color: "#8290a1", fontSize: 20 }} />
                    </InputAdornment>
                  ),
                }}
              />
              <TextField
                fullWidth
                id="password"
                name="password"
                label="Contraseña"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                required
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                disabled={loading}
                slotProps={{ inputLabel: { shrink: true } }}
                sx={loginFieldSx}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <LockOutlinedIcon sx={{ color: "#8290a1", fontSize: 20 }} />
                    </InputAdornment>
                  ),
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton
                        aria-label={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
                        onClick={() => setShowPassword((visible) => !visible)}
                        edge="end"
                      >
                        {showPassword ? (
                          <VisibilityOffIcon fontSize="small" />
                        ) : (
                          <VisibilityIcon fontSize="small" />
                        )}
                      </IconButton>
                    </InputAdornment>
                  ),
                }}
              />

              <Button
                fullWidth
                type="submit"
                variant="contained"
                disabled={loading}
                aria-busy={loading}
                sx={{
                  mt: 3,
                  minHeight: 52,
                  borderRadius: 2,
                  bgcolor: "#10243d",
                  color: "#fff",
                  fontSize: 15,
                  fontWeight: 700,
                  textTransform: "none",
                  boxShadow: "none",
                  "&:hover": { bgcolor: "#19385d", boxShadow: "none" },
                  "&.Mui-disabled": { bgcolor: "#8290a1", color: "#fff" },
                }}
              >
                {loading ? (
                  <>
                    <CircularProgress size={19} color="inherit" sx={{ mr: 1.25 }} />
                    Ingresando...
                  </>
                ) : (
                  "Ingresar a mi cuenta"
                )}
              </Button>
            </Box>

            <Typography
              sx={{
                mt: 3,
                color: "#8591a0",
                fontSize: 12,
                textAlign: "center",
                lineHeight: 1.6,
              }}
            >
              Acceso exclusivo para usuarios autorizados.
            </Typography>
          </Box>
        </Paper>
      </Container>

      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        aria-labelledby="app-info-title"
        PaperProps={{ sx: { borderRadius: 3, maxWidth: 440 } }}
      >
        <DialogTitle id="app-info-title" sx={{ color: "#142238", fontWeight: 700 }}>
          Una gestión más simple y ordenada
        </DialogTitle>
        <DialogContent>
          <Typography sx={{ color: "#697586", lineHeight: 1.7 }}>
            La aplicación permite generar informes profesionales de inspección
            vehicular de manera rápida y estructurada.
          </Typography>
          <List dense sx={{ mt: 1 }}>
            {appFeatures.map((feature) => (
              <ListItem key={feature} disableGutters>
                <ListItemIcon sx={{ minWidth: 34, color: "#21805c" }}>
                  <CheckCircleOutlineIcon fontSize="small" />
                </ListItemIcon>
                <ListItemText primary={feature} />
              </ListItem>
            ))}
          </List>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2.5 }}>
          <Button onClick={() => setOpen(false)} sx={{ textTransform: "none" }}>
            Cerrar
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
