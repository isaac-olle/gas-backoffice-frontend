import { ReactNode } from 'react';

interface PageLayoutProps {
  title: string;
  action?: ReactNode;
  children: ReactNode;
}

export function PageLayout({ title, action, children }: PageLayoutProps) {
  return (
    <div className="mx-auto max-w-[96rem]">
      <header className="mb-6 flex flex-wrap items-center justify-between gap-4 sm:mb-8">
        <h1 className="text-2xl font-semibold tracking-tight text-slate-100 sm:text-[30px] sm:leading-tight">{title}</h1>
        {action}
      </header>
      {children}
    </div>
  );
}
