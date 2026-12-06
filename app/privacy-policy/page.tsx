import type { Metadata } from 'next';
import { LegalPage } from '@/components/LegalDocuments';

export const metadata: Metadata = { title: 'Privacy Policy | Athletic System' };

export default function PrivacyPolicyPage() {
  return <LegalPage document="privacy" />;
}
