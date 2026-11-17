export interface LogActor {
    _id?: string;
    name?: string;
    lastName?: string;
    email?: string;
}

export interface LogRecord {
    _id: string;
    date: string;
    requestId?: string;
    request: {
        method: string;
        endpoint: string;
    };
    operation: string;
    resource?: string;
    resourceId?: string;
    actor?: string | LogActor | null;
    statusCode?: number;
    success: boolean;
    durationMs?: number;
    errorCode?: string;
}
