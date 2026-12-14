import Link from "next/link";

export default function NotFound() {
  return (
    <section className="night" data-theme="night" style={{ minHeight: "80vh", display: "flex", alignItems: "center" }}>
      <div className="wrap" style={{ paddingTop: "var(--header-h)" }}>
        <p className="dateline">Page not found</p>
        <h1 className="h1">This thread ends here</h1>
        <p className="lede" style={{ marginTop: 20 }}>
          The page you asked for does not exist. <Link href="/">Return to the beginning</Link>.
        </p>
      </div>
    </section>
  );
}
