import type { Metadata } from 'next';
import { LegalPage } from '@/components/LegalDocuments';

export const metadata: Metadata = { title: 'Terms of Use | Athletic System' };

export default function TermsPage() {
  return <LegalPage document="terms" />;
}
