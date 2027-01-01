import Link from "next/link";
import { RegisterCta } from "@/components/register-cta";
import { TypingTest } from "@/components/typing-test/typing-test";

export default function NotFound() {
  return (
    <main className="wrap type-page">
      <div className="type-page-head">
        <p className="page-kicker">404</p>
        <h1>This page is not on the board</h1>
        <p className="text-(--dim)">Head back home, or start typing and see how fast you are.</p>
        <div className="mt-2 flex justify-center gap-2.5">
          <Link href="/" className="btn btn-primary">
            Home
          </Link>
          <RegisterCta className="btn btn-secondary">Register</RegisterCta>
        </div>
      </div>
      <TypingTest />
    </main>
  );
}
