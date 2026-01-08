import MapC from "../components/map_c";
import { SiteTP } from "@/types/sites";

export default async function Home() {

  const res = await fetch(process.env.NEXT_PUBLIC_BACK_API + 'sites/getAllSite')
  const sites:SiteTP[] = await res.json();
  
  return (
    <div className="flex min-h-screen items-center justify-center bg-zinc-50 font-sans">
      <MapC sites={sites}/>
    </div>
  );
}
