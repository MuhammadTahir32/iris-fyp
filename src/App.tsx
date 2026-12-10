export default function App() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-6 p-6 text-center">
      <img src="/iris-logo-light.svg" alt="I.R.I.S." width={296} height={102} />
      <h1 className="text-4xl font-bold" style={{ color: "var(--accent)" }}>
        Hello I.R.I.S.
      </h1>
      <p>The website is on its way.</p>
      <p className="text-sm">Assistive prototype, not a medical device.</p>
    </main>
  );
}
