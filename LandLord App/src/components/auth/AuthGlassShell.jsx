import AuthGlassBackground from './AuthGlassBackground.jsx';

const SHELL_WIDTH = {
  default: 'max-w-[24rem]',
  wide: 'max-w-[36rem]',
};

/**
 * @param {{
 *   title: string,
 *   subtitle?: string,
 *   size?: 'default' | 'wide',
 *   brandHref?: string,
 *   children: import('react').ReactNode,
 * }} props
 */
export default function AuthGlassShell({
  title,
  subtitle,
  size = 'default',
  brandHref = '/',
  children,
}) {
  return (
    <div className="relative flex min-h-screen items-start justify-center overflow-x-hidden bg-gradient-to-br from-[#050d18] via-[#0c2540] to-[#1a5588] px-4 py-8 sm:items-center sm:px-5 sm:py-10">
      <AuthGlassBackground />

      <div
        className={`pointer-events-none absolute z-[1] h-[min(420px,75vh)] rounded-[2rem] bg-[#A51C30]/12 blur-[90px] ${
          size === 'wide' ? 'w-[min(520px,92vw)]' : 'w-[min(380px,90vw)]'
        }`}
      />

      <div className={`relative z-10 w-full ${SHELL_WIDTH[size] ?? SHELL_WIDTH.default}`}>
        <div className="rounded-2xl bg-gradient-to-b from-white/14 via-[#15314A]/35 to-[#0a1628]/50 p-px shadow-[0_32px_80px_rgba(0,0,0,0.5)]">
          <div className="relative rounded-[0.95rem] border border-white/[0.12] bg-[#15314A]/55 px-5 py-5 backdrop-blur-3xl sm:px-6 sm:py-6">
            <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#A51C30]/70 to-transparent" />

            <a
              href={brandHref}
              className="relative mb-4 flex flex-col items-center gap-2 no-underline transition-opacity hover:opacity-90"
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white p-1">
                <img
                  src="/icon.png"
                  alt=""
                  className="h-full w-full object-contain"
                />
              </div>
              <span className="font-heading text-lg font-bold tracking-tight text-white">
                Ciao
                <span className="bg-gradient-to-r from-[#ffb8c0] to-white bg-clip-text text-transparent">
                  Nest
                </span>
              </span>
            </a>

            <div className="relative mb-4">
              <h1 className="font-heading text-xl font-bold tracking-tight text-white sm:text-[1.35rem]">
                {title}
              </h1>
              {subtitle ? (
                <p className="mt-1 text-xs leading-snug text-white/45">{subtitle}</p>
              ) : null}
            </div>

            {children}
          </div>
        </div>
      </div>
    </div>
  );
}
