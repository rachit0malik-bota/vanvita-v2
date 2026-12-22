import Link from 'next/link';

export default function NotFound() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center px-6 text-center bg-[#F2EAE5] text-[#3B2314]">
      <p className="font-display tracking-[0.18em] uppercase text-[12px] text-[#752D43] mb-4">
        404 · Page not found
      </p>
      <h1 className="font-serif text-[38px] sm:text-[52px] leading-[1.1] mb-4">
        This path isn&rsquo;t part of the sanctuary.
      </h1>
      <p className="text-[16px] text-[#6E5343] max-w-md mb-8">
        The page you were looking for may have moved. Let&rsquo;s take you back somewhere calm.
      </p>
      <Link
        href="/"
        className="inline-flex items-center px-6 py-3 text-[14px] font-medium text-[#F2EAE5] bg-[#752D43] hover:bg-[#5A1E31] rounded-full transition-colors"
      >
        Return home
      </Link>
    </main>
  );
}
