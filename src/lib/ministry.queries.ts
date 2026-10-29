import { queryOptions } from '@tanstack/react-query';
import { getPublicMinistry } from './ministry.functions';
export const publicMinistryOptions = queryOptions({ queryKey: ['public-ministry'], queryFn: () => getPublicMinistry(), staleTime: 60_000, refetchInterval: 120_000 });