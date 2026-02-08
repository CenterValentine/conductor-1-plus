import Nav from './Nav';

export default function Shell({ children }: { children: React.ReactNode }) {
  return (
    <div className="main-shell">
      <Nav />
      <main className="flex flex-col gap-6">{children}</main>
    </div>
  );
}
