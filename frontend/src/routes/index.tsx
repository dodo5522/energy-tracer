import { createFileRoute } from '@tanstack/react-router';
import { RouteError, Top } from '#/components/pages';
import { requireProtectedSession } from '#/lib/auth/protected-pages';

export const Route = createFileRoute('/')({
  beforeLoad: () => requireProtectedSession('/'),
  component: () => <Top search={{ redirect: Route.fullPath }} />,
  errorComponent: () => <RouteError />,
});
