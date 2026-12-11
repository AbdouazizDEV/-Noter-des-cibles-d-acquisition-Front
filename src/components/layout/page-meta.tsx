"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type Dispatch,
  type ReactNode,
  type SetStateAction,
} from "react";

export type Breadcrumb = {
  label: string;
  href?: string;
};

export type PageMetaValue = {
  title: string;
  breadcrumbs: Breadcrumb[];
};

type PageMetaContextValue = {
  meta: PageMetaValue;
  setMeta: Dispatch<SetStateAction<PageMetaValue>>;
};

const PageMetaContext = createContext<PageMetaContextValue | null>(null);

const INITIAL_META: PageMetaValue = {
  title: "Notation des cibles",
  breadcrumbs: [],
};

export function PageMetaProvider({ children }: { children: ReactNode }) {
  const [meta, setMeta] = useState<PageMetaValue>(INITIAL_META);
  const value = useMemo(() => ({ meta, setMeta }), [meta]);
  return <PageMetaContext.Provider value={value}>{children}</PageMetaContext.Provider>;
}

export function usePageMeta(): PageMetaValue {
  const context = useContext(PageMetaContext);
  return context?.meta ?? INITIAL_META;
}

export function PageMeta({ title, breadcrumbs = [] }: { title: string; breadcrumbs?: Breadcrumb[] }) {
  const context = useContext(PageMetaContext);
  const serialized = JSON.stringify(breadcrumbs);

  useEffect(() => {
    const nextBreadcrumbs = JSON.parse(serialized) as Breadcrumb[];
    context?.setMeta((current) => {
      if (current.title === title && JSON.stringify(current.breadcrumbs) === serialized) {
        return current;
      }
      return { title, breadcrumbs: nextBreadcrumbs };
    });
    document.title = `${title} · Notation des cibles`;
  }, [context, serialized, title]);

  return null;
}
