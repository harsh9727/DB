import { BirthdayExperience } from '@/components/layout/BirthdayExperience';
import { getSiteContent, maskSiteContent } from '@/lib/cms/cmsServer';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const initialContent = await getSiteContent();
  return <BirthdayExperience initialContent={maskSiteContent(initialContent)} />;
}
