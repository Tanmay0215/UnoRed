import { useState, useEffect } from 'react';
import { apiService } from '../services/apiService';

export function useServerStatus() {
    const [isServerOnline, setIsServerOnline] = useState<boolean | null>(null);
    const [lastChecked, setLastChecked] = useState<Date | null>(null);

    const checkServerStatus = async () => {
        try {
            const isConnected = await apiService.testConnection();
            setIsServerOnline(isConnected);
            setLastChecked(new Date());
        } catch (error) {
            setIsServerOnline(false);
            setLastChecked(new Date());
        }
    };

    useEffect(() => {
        // Check server status on mount
        checkServerStatus();

        // Check server status every 30 seconds
        const interval = setInterval(checkServerStatus, 30000);

        return () => clearInterval(interval);
    }, []);

    return {
        isServerOnline,
        lastChecked,
        checkServerStatus
    };
}