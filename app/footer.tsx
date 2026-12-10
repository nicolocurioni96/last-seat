import Link from "next/link";

export default function Footer({ operator = false }: { operator?: boolean }) {
  return (
    <footer className="site-footer">
      <p>Made with <span aria-label="love">🧡</span> by Nicolò Curioni for Supabase</p>
      <nav aria-label="Demo links">
        <a href="https://builderbase.com/event/supabase-launchweek-hackathon">Supabase Launchweek Hackathon</a>
        <Link href={operator ? "/" : "/operator"}>{operator ? "Customer view" : "Staff sign-in"}</Link>
      </nav>
    </footer>
  );
}
