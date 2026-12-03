import { BirthdayExperience } from '@/components/birthday/BirthdayExperience';
import { getSiteContent } from '@/lib/cms-server';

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
