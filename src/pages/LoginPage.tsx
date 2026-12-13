import { useAuth } from '../modules/auth/AuthContext';
import { GasStationIcon } from './components/icons/GasStationIcon';

export function LoginPage() {
  const { useCases } = useAuth();

  const handleGoogleLogin = () => {
    useCases.authorize({ idpReferenceName: 'google' });
  };

  const handleMicrosoftLogin = () => {
    useCases.authorize({ idpReferenceName: 'microsoft' });
  };

  return (
    <main className="grid min-h-screen place-items-center bg-slate-950 bg-[radial-gradient(ellipse_32rem_24rem_at_50%_20%,rgb(127_29_29_/_0.24),transparent)] px-4 py-10">
        <div className="data-panel w-full max-w-sm p-6 shadow-2xl shadow-black/35 sm:p-8">
          <div className="mb-8 flex flex-col items-center text-center">
            <div className="mb-5 rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-red-400">
              <GasStationIcon className="h-8 w-8" />
            </div>
            <h1 className="text-4xl font-semibold tracking-tight text-slate-100">
              GAS
            </h1>
            <p className="mt-2 text-sm text-slate-400">General Authorization Server</p>
          </div>

          <button
            type="button"
            onClick={handleGoogleLogin}
            className="button-primary min-h-11 w-full"
          >
            <GoogleIcon className="w-5 h-5" />
            Login with Google
          </button>

          <button
            type="button"
            onClick={handleMicrosoftLogin}
            className="button-primary mt-3 min-h-11 w-full"
          >
            <MicrosoftIcon className="w-5 h-5 shrink-0" />
            Login with Microsoft Entra ID
          </button>

        </div>
    </main>
  );
}

function MicrosoftIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 21 21" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path fill="#f25022" d="M0 0h10v10H0z" />
      <path fill="#7fba00" d="M11 0h10v10H11z" />
      <path fill="#00a4ef" d="M0 11h10v10H0z" />
      <path fill="#ffb900" d="M11 11h10v10H11z" />
    </svg>
  );
}

function GoogleIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path
        fill="#EA4335"
        d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
      />
      <path
        fill="#4285F4"
        d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
      />
      <path
        fill="#FBBC05"
        d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
      />
      <path
        fill="#34A853"
        d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
      />
    </svg>
  );
}
