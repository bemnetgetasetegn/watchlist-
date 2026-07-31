'use client';

import { useState, useEffect } from 'react';
import { getCoupleId } from '@/lib/couple';
import { supabase } from '@/lib/supabase/client';
import type { Couple } from '@/types';

export function useCouple() {
  const [couple, setCouple] = useState<Couple | null>(null);
  const [coupleId, setCoupleIdState] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const id = getCoupleId();
    setCoupleIdState(id);

    if (id) {
      supabase
        .from('couples')
        .select('*')
        .eq('id', id)
        .single()
        .then(({ data }) => {
          setCouple(data);
          setLoading(false);
        });
    } else {
      setLoading(false);
    }
  }, []);

  return { couple, coupleId, loading };
}
