import { useApp } from './useAuth';

export const useCars = () => {
  const { cars, getCarById } = useApp();

  const getCars = () => {
    return cars;
  };

  return { getCars, getCarById };
};