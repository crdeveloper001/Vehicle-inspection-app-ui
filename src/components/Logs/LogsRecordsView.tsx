import { useMemo, useState } from 'react';
import {
    Alert,
    Box,
    Button,
    Chip,
    CircularProgress,
    Dialog,
    DialogContent,
    DialogTitle,
    IconButton,
    InputAdornment,
    Paper,
    Stack,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TablePagination,
    TableRow,
    TextField,
    Typography,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import RefreshIcon from '@mui/icons-material/Refresh';
import SearchIcon from '@mui/icons-material/Search';
import { useLogs } from '../../hooks/UseLogs/UseLogs';
import type { LogRecord } from '../../interfaces/Logs';

const LOG_READER_ROLES = new Set(['admin', 'developer']);

const hasLogsAccess = (user: unknown): boolean => {
    if (typeof user !== 'object' || user === null || !('userType' in user)) return false;
    const role = user.userType;
    return typeof role === 'string' && LOG_READER_ROLES.has(role.trim().toLowerCase());
};

const getStoredUser = (): unknown => {
    const storedUser = sessionStorage.getItem('user');
    if (!storedUser) return null;

    try {
        return JSON.parse(storedUser) as unknown;
    } catch {
        return null;
    }
};

const formatDate = (date: string): string => {
    const parsedDate = new Date(date);
    return Number.isNaN(parsedDate.getTime()) ? date : parsedDate.toLocaleString();
};

const getActorLabel = (actor: LogRecord['actor']): string => {
    if (!actor) return 'Sistema';
    if (typeof actor === 'string') return actor;

    const name = `${actor.name ?? ''} ${actor.lastName ?? ''}`.trim();
    return name || actor.email || actor._id || 'Sistema';
};

const getRecordSearchText = (record: LogRecord): string =>
    [
        record.requestId,
        record.request.method,
        record.request.endpoint,
        record.operation,
        record.resource,
        record.resourceId,
        getActorLabel(record.actor),
        record.statusCode,
        record.success ? 'success correcto' : 'failed fallido',
        record.durationMs,
        record.errorCode,
        record.date,
    ].join(' ').toLowerCase();

interface DetailRowProps {
    label: string;
    value: string;
}

const DetailRow = ({ label, value }: DetailRowProps) => (
    <Stack direction={{ xs: 'column', sm: 'row' }} spacing={0.5} sx={{ py: 1, borderBottom: 1, borderColor: 'divider' }}>
        <Typography variant="body2" color="text.secondary" sx={{ minWidth: 140 }}>
            {label}
        </Typography>
        <Typography variant="body2" sx={{ overflowWrap: 'anywhere' }}>
            {value}
        </Typography>
    </Stack>
);

const LogsRecordsView = () => {
    const canViewLogs = hasLogsAccess(getStoredUser());
    const { logs, loading, error, refreshLogs } = useLogs(canViewLogs);
    const [search, setSearch] = useState('');
    const [selectedLog, setSelectedLog] = useState<LogRecord | null>(null);
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(25);

    const filteredLogs = useMemo(
        () => logs.filter((log) => getRecordSearchText(log).includes(search.trim().toLowerCase())),
        [logs, search],
    );
    const visibleLogs = filteredLogs.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);

    if (!canViewLogs) {
        return (
            <Alert severity="error" sx={{ mt: 2 }}>
                No tienes permiso para ver los logs del sistema. Esta página está disponible para administradores y desarrolladores.
            </Alert>
        );
    }

    return (
        <Paper
            elevation={0}
            sx={{
                minHeight: '78vh',
                p: { xs: 2, sm: 3 },
                border: 1,
                borderColor: 'divider',
                borderRadius: 2,
            }}
        >
            <Stack
                direction={{ xs: 'column', md: 'row' }}
                justifyContent="space-between"
                alignItems={{ xs: 'stretch', md: 'center' }}
                spacing={2}
                mb={3}
            >
                <Box>
                    <Typography variant="h5" fontWeight={700}>
                        Registros del sistema
                    </Typography>
                    <Typography variant="body2" color="text.secondary" mt={0.5}>
                        Los últimos {logs.length} eventos de la API, del más reciente al más antiguo (máximo 200).
                    </Typography>
                </Box>

                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1} alignItems="stretch">
                    <TextField
                        size="small"
                        value={search}
                        placeholder="Buscar logs..."
                        onChange={(event) => {
                            setSearch(event.target.value);
                            setPage(0);
                        }}
                        inputProps={{ 'aria-label': 'Buscar logs' }}
                        InputProps={{
                            startAdornment: (
                                <InputAdornment position="start">
                                    <SearchIcon fontSize="small" />
                                </InputAdornment>
                            ),
                        }}
                    />
                    <Button
                        variant="outlined"
                        startIcon={loading ? <CircularProgress size={16} /> : <RefreshIcon />}
                        onClick={() => void refreshLogs()}
                        disabled={loading}
                    >
                        Actualizar
                    </Button>
                </Stack>
            </Stack>

            {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

            {loading && logs.length === 0 ? (
                <Stack alignItems="center" justifyContent="center" sx={{ minHeight: 280 }} spacing={2}>
                    <CircularProgress />
                    <Typography color="text.secondary">Cargando logs...</Typography>
                </Stack>
            ) : (
                <TableContainer sx={{ maxHeight: 'calc(100vh - 300px)' }}>
                    <Table stickyHeader size="small" aria-label="API logs">
                        <TableHead>
                            <TableRow>
                                <TableCell>Fecha</TableCell>
                                <TableCell>Resultado</TableCell>
                                <TableCell>Método</TableCell>
                                <TableCell>Operación</TableCell>
                                <TableCell>Endpoint</TableCell>
                                <TableCell>Usuario</TableCell>
                                <TableCell align="right">Duración</TableCell>
                                <TableCell align="center">Detalles</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {visibleLogs.map((log) => (
                                <TableRow key={log._id} hover>
                                    <TableCell sx={{ whiteSpace: 'nowrap' }}>{formatDate(log.date)}</TableCell>
                                    <TableCell>
                                        <Chip
                                            size="small"
                                            label={log.statusCode ?? (log.success ? 'Correcto' : 'Fallido')}
                                            color={log.success ? 'success' : 'error'}
                                            variant="outlined"
                                        />
                                    </TableCell>
                                    <TableCell>
                                        <Chip size="small" label={log.request.method} />
                                    </TableCell>
                                    <TableCell sx={{ textTransform: 'capitalize' }}>{log.operation}</TableCell>
                                    <TableCell sx={{ minWidth: 180, maxWidth: 360, overflowWrap: 'anywhere' }}>
                                        {log.request.endpoint}
                                    </TableCell>
                                    <TableCell sx={{ minWidth: 120 }}>{getActorLabel(log.actor)}</TableCell>
                                    <TableCell align="right" sx={{ whiteSpace: 'nowrap' }}>
                                        {typeof log.durationMs === 'number' ? `${log.durationMs.toFixed(2)} ms` : '—'}
                                    </TableCell>
                                    <TableCell align="center">
                                        <Button size="small" onClick={() => setSelectedLog(log)}>
                                        Ver
                                        </Button>
                                    </TableCell>
                                </TableRow>
                            ))}
                            {visibleLogs.length === 0 && (
                                <TableRow>
                                    <TableCell colSpan={8} align="center" sx={{ py: 6 }}>
                                        <Typography color="text.secondary">
                                            {logs.length === 0 ? 'No hay logs disponibles.' : 'No hay logs que coincidan con la búsqueda.'}
                                        </Typography>
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </TableContainer>
            )}

            <TablePagination
                component="div"
                count={filteredLogs.length}
                page={page}
                onPageChange={(_event, nextPage) => setPage(nextPage)}
                rowsPerPage={rowsPerPage}
                onRowsPerPageChange={(event) => {
                    setRowsPerPage(Number(event.target.value));
                    setPage(0);
                }}
                rowsPerPageOptions={[10, 25, 50]}
            />

            <Dialog open={selectedLog !== null} onClose={() => setSelectedLog(null)} fullWidth maxWidth="sm">
                <DialogTitle>
                    Detalles del registro
                    <IconButton
                        aria-label="Close log details"
                        onClick={() => setSelectedLog(null)}
                        sx={{ position: 'absolute', right: 8, top: 8 }}
                    >
                        <CloseIcon />
                    </IconButton>
                </DialogTitle>
                {selectedLog && (
                    <DialogContent dividers>
                        <DetailRow label="Fecha" value={formatDate(selectedLog.date)} />
                        <DetailRow label="ID de solicitud" value={selectedLog.requestId || selectedLog._id} />
                        <DetailRow label="Método" value={selectedLog.request.method} />
                        <DetailRow label="Endpoint" value={selectedLog.request.endpoint} />
                        <DetailRow label="Operación" value={selectedLog.operation} />
                        <DetailRow label="Recurso" value={selectedLog.resource || '—'} />
                        <DetailRow label="ID de recurso" value={selectedLog.resourceId || '—'} />
                        <DetailRow label="Usuario" value={getActorLabel(selectedLog.actor)} />
                        <DetailRow label="Estado HTTP" value={String(selectedLog.statusCode ?? '—')} />
                        <DetailRow label="Correcto" value={selectedLog.success ? 'Sí' : 'No'} />
                        <DetailRow
                            label="Duración"
                            value={typeof selectedLog.durationMs === 'number' ? `${selectedLog.durationMs.toFixed(2)} ms` : '—'}
                        />
                        <DetailRow label="Código de error" value={selectedLog.errorCode || '—'} />
                    </DialogContent>
                )}
            </Dialog>
        </Paper>
    );
};

export default LogsRecordsView;
