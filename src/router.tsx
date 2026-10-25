import { QueryClient } from "@tanstack/react-query";
import { createRouter } from "@tanstack/react-router";
import { routeTree } from "./routeTree.gen";
import { authReturnKey, privateDestination, privatePaths } from './lib/auth-flow';

export const getRouter = () => {
  const queryClient = new QueryClient();

  const router = createRouter({
    routeTree,
    context: { queryClient },
    scrollRestoration: true,
    defaultPreloadStaleTime: 0,
  });

  // Remember navigation intent only; the managed gate still validates access.
  router.subscribe('onBeforeLoad', ({ toLocation }) => {
    if (typeof window !== 'undefined' && privatePaths.some(path => path === toLocation.pathname)) {
      window.sessionStorage.setItem(authReturnKey, privateDestination(toLocation.href));
    }
  });

  return router;
};
