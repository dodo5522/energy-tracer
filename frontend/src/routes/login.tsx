import { createFileRoute } from '@tanstack/react-router';
import { LogIn } from '#/components/pages';
import { resolveProtectedPath } from '#/lib/auth/protected-pages';
import type { LoginSearch } from '#/types';

const LogInRoot = () => {
  const search = Route.useSearch();
  return <LogIn redirectTo={resolveProtectedPath(search.redirect)} />;
};

export const Route = createFileRoute('/login')({
  validateSearch: (search: Record<string, unknown>): LoginSearch => ({
    redirect: typeof search.redirect === 'string' ? search.redirect : undefined,
  }),
  component: LogInRoot,
});
