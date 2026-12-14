import axios from 'axios';
import { useCallback, useEffect, useState } from 'react';
import type { LogRecord } from '../../interfaces/Logs';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL?.replace(/\/$/, '') || 'https://vehicle-inspection-app-server.onrender.com';
const LOGS_ROUTE = import.meta.env.VITE_API_LOGS_ROUTE || '/api/logs';
const LOGS_ENDPOINT = `${API_BASE_URL}${LOGS_ROUTE}`;

interface LogsResponse {
    success: boolean;
    count: number;
    data: LogRecord[];
}

export const useLogs = (enabled: boolean) => {
    const [logs, setLogs] = useState<LogRecord[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const fetchLogs = useCallback(async () => {
        if (!enabled) return;

        const token = sessionStorage.getItem('token');
        if (!token) {
            setError('La sesión expiró. Inicia sesión nuevamente.');
            setLogs([]);
            return;
        }

        setLoading(true);
        setError(null);
        try {
            const response = await axios.get<LogsResponse>(LOGS_ENDPOINT, {
                headers: { Authorization: `Bearer ${token}` },
            });
            setLogs(response.data.data);
        } catch (requestError) {
            if (axios.isAxiosError<{ message?: string }>(requestError)) {
                setError(requestError.response?.data?.message ?? requestError.message);
            } else if (requestError instanceof Error) {
                setError(requestError.message);
            } else {
                setError('Ocurrió un error inesperado al cargar los logs.');
            }
        } finally {
            setLoading(false);
        }
    }, [enabled]);

    useEffect(() => {
        if (enabled) void fetchLogs();
    }, [enabled, fetchLogs]);

    return { logs, loading, error, refreshLogs: fetchLogs };
};