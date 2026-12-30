
import { useEffect, useRef, useState } from "react";

type UseIntersectionObserverOptions = IntersectionObserverInit;

export const useIntersectionObserver = (
  options: UseIntersectionObserverOptions = {},
) => {
  const [isIntersecting, setIsIntersecting] = useState(false);
  const targetRef = useRef<HTMLDivElement>(null);

  const { root, rootMargin, threshold } = options;

  useEffect(() => {
    const target = targetRef.current;

    if (!target) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsIntersecting(entry.isIntersecting);
      },
      {
        root,
        rootMargin,
        threshold,
      },
    );

    observer.observe(target);

    return () => observer.disconnect();
  }, [root, rootMargin, threshold]);

  return { targetRef, isIntersecting };
};
