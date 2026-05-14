import { useState, useEffect } from 'react';

/**
 * useFormPersistence
 * Hook para guardar automáticamente el estado de un formulario en localStorage.
 * 
 * @param {string} key - Identificador único para el almacenamiento.
 * @param {any} initialValue - Valor inicial si no hay nada guardado.
 */
export const useFormPersistence = (key, initialValue) => {
  const [value, setValue] = useState(() => {
    const saved = localStorage.getItem(key);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        return initialValue;
      }
    }
    return initialValue;
  });

  useEffect(() => {
    localStorage.setItem(key, JSON.stringify(value));
  }, [key, value]);

  const clearPersistence = () => {
    localStorage.removeItem(key);
    setValue(initialValue);
  };

  return [value, setValue, clearPersistence];
};
