import type { Metadata } from 'next';
import SecretAdminPortal from '@/components/SecretAdminPortal';

export const metadata: Metadata = {
  title: 'درگاه امنیتی مدیریت | پارس سیلیکون',
  robots: {
    index: false,
    follow: false,
  },
};

export default function SecretAdminVaultPage() {
  return <SecretAdminPortal />;
}
