import { getPastRuns } from '@/app/actions';
import { HistoryPage } from '@/components/history-page';
import type { PastRunClient } from '@/lib/types';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Terminal } from 'lucide-react';

export const dynamic = 'force-dynamic';

export default async function History() {
  let pastRuns: PastRunClient[] = [];
  let error: string | null = null;
  try {
    pastRuns = await getPastRuns();
  } catch (e: any) {
    console.error("Failed to fetch past runs:", e);
    if (e.code === 'permission-denied' || (e.message && e.message.includes('PERMISSION_DENIED'))) {
      error = "The Firestore API is not enabled for your project. Please enable it in the Google Cloud console for your Firebase project and then refresh this page.";
    } else if (e.message?.includes('firestore.googleapis.com')) {
      error = "The Firestore API is not enabled for your project. Please enable it in the Google Cloud console for your Firebase project and then refresh this page.";
    } else {
      error = "Could not connect to the database. Please ensure your Firebase configuration is correct and Firestore rules are set up.";
    }
  }

  if (error) {
    return (
      <div className="container py-10">
        <Alert variant="destructive">
          <Terminal className="h-4 w-4" />
          <AlertTitle>Error Fetching History</AlertTitle>
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      </div>
    );
  }

  return <HistoryPage initialRuns={pastRuns} />;
}
