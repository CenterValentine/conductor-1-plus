import StudioProviders from '@/components/studio/StudioProviders';

export default function StudioLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <StudioProviders>
      {children}
    </StudioProviders>
  );
}
