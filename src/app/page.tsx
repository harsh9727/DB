import { BirthdayExperience } from '@/components/layout/BirthdayExperience';
import { getSiteContent } from '@/lib/cms/cmsServer';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const initialContent = await getSiteContent();
  return (
    <BirthdayExperience
      initialContent={{
        ...initialContent,
        adminPasscode: '',
      }}
    />
  );
}
