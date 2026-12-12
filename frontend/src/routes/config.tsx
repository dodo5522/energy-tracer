import { createFileRoute } from '@tanstack/react-router';
import { Configuration, RouteError } from '#/components/pages';
import { requireProtectedSession } from '#/lib/auth/protected-pages';

export const Route = createFileRoute('/config')({
  beforeLoad: () => requireProtectedSession('/config'),
  component: () => <Configuration search={{ redirect: Route.fullPath }} />,
  errorComponent: () => <RouteError />,
});
