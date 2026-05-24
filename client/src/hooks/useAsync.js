import { useState, useCallback, useEffect } from 'react';

export const useAsync = (asyncFunction, immediate = true) => {
  const [status, setStatus] = useState(immediate ? 'loading' : 'idle');
  const [value, setValue] = useState(null);
  const [error, setError] = useState(null);

  const execute = useCallback(async (...args) => {
    setStatus('loading');
    setValue(null);
    setError(null);

    try {
      const response = await asyncFunction(...args);
      setValue(response.data || response);
      setStatus('success');
      return response;
    } catch (err) {
      setError(err);
      setStatus('error');
      throw err;
    }
  }, [asyncFunction]);

  useEffect(() => {
    if (immediate) {
      execute();
    }
  }, [execute, immediate]);

  return { execute, status, value, error };
};

export const useFetch = (url) => {
  return useAsync(async () => {
    const response = await fetch(url);
    if (!response.ok) throw new Error(response.statusText);
    return response.json();
  });
};
