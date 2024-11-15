import { useState, useCallback } from "react";

const useFetchData = <T,>(initialData: T, method = "GET") => {
  const [data, setData] = useState<T>(initialData);
  const [hasError, setHasError] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const fetchData = useCallback(
    async (url: string, body?: BodyInit | null | undefined) => {
      setIsLoading(true);
      if (hasError) setHasError(false);

      const response = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
        },
        body,
      });

      if (response.ok) {
        const result = await response.json();
        setData(result);
      } else {
        setData(initialData);
        if (!hasError) setHasError(true);
      }

      setIsLoading(false);
      return response;
    },
    [hasError, initialData, method]
  );

  return { data, isLoading, hasError, setData, fetchData };
};

export default useFetchData;
