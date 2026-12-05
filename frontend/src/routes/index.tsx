import { createFileRoute, redirect } from "@tanstack/react-router";
import { RouteError, Top } from "#/components/pages";
import { getSession } from "#/lib/auth/functions";

export const Route = createFileRoute("/")({
  beforeLoad: async () => {
    const session = await getSession();
    if (!session) {
      throw redirect({
        to: "/login",
        search: {
          redirect: "/",
        },
      });
    }
  },
  component: () => <Top search={{ redirect: Route.fullPath }} />,
  errorComponent: () => <RouteError />,
});
