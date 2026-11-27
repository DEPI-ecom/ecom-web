// Backend error format: { error: { code, message, details } }
export function getErrorMessage(error, fallback = 'Something went wrong. Please try again.') {
    if (error?.response) {
        const apiMessage = error.response.data?.error?.message;
        if (apiMessage) return apiMessage;
        if (error.response.status === 503) {
            return 'A required service is temporarily unavailable. Please try again shortly.';
        }
    } else if (error?.request) {
        return 'Cannot reach the server. Check your connection and try again.';
    }
    return fallback;
}

export const getErrorCode = (error) => error?.response?.data?.error?.code ?? null;

export function getErrorDetails(error) {
    const details = error?.response?.data?.error?.details;
    if (!details) return [];

    if (Array.isArray(details)) {
        return details
            .map((d) => {
                if (typeof d === 'string') return d;
                const field = d?.field ?? (d?.path ? [].concat(d.path).join('.') : null);
                return field && d?.message ? `${field}: ${d.message}` : d?.message;
            })
            .filter(Boolean);
    }

    if (typeof details === 'object') {
        // Zod's flatten() shape: { formErrors: [], fieldErrors: { field: [messages] } }
        const fields = details.fieldErrors ?? details;
        return Object.entries(fields).flatMap(([field, messages]) =>
            [].concat(messages)
                .filter((m) => typeof m === 'string')
                .map((m) => `${field}: ${m}`)
        );
    }

    return [];
}