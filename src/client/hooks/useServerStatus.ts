import { useState } from 'react';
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

    // Remove automatic server status checking
    // useEffect(() => {
    //     // Check server status on mount
    //     checkServerStatus();

    //     // Check server status every 2 minutes (further reduced frequency)
    //     const interval = setInterval(checkServerStatus, 120000);

    //     return () => clearInterval(interval);
    // }, []);

    return {
        isServerOnline,
        lastChecked,
        checkServerStatus
    };
}