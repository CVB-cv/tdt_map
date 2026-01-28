'use client'

import dynamic from 'next/dynamic'
import { SiteTP } from '@/types/sites'

const Map = dynamic(() => import('../components/route_map'), {
  ssr: false,
  loading: () => <p className="m-4">Loading...</p>,
})

export default function MapC({ sites }: { sites: SiteTP[] }) {
  return <Map sites={sites} />
}