'use client';

import { useEffect } from 'react';
import { getSupabaseBrowserClient } from '@/lib/supabase-browser';

export function useRealtime(table, callback, filter = null) {
    const supabase = getSupabaseBrowserClient();

    useEffect(() => {
        const channelConfig = {
            event: '*',
            schema: 'public',
            table,
        };

        if (filter) {
            channelConfig.filter = filter;
        }

        const channel = supabase
            .channel(`realtime-${table}-${filter || 'all'}`)
            .on('postgres_changes', channelConfig, (payload) => {
                callback(payload);
            })
            .subscribe();

        return () => {
            supabase.removeChannel(channel);
        };
    }, [supabase, table, filter, callback]);
}
