'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function EtatsPage() {
  const router = useRouter();
  useEffect(() => {
    router.replace('/etats/paiements-periode');
  }, [router]);
  return null;
}
