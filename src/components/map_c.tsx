'use client'

import dynamic from 'next/dynamic';
import { SiteTP } from '@/types/sites';

export default function MapC({sites}:{sites:SiteTP[]}) {
    
    const Map = dynamic(() => import('../components/route_map'), {
      ssr: false,
      loading: () => <p className="m-4">Loading...</p>,
      props: { sites:sites },
    });

    return(
        <Map sites={sites || []}/>
    );
}