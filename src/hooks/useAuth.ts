import { useAppSelector } from './useAppSelector';
import { useAppDispatch } from './useAppDispatch';
import { logout } from '../store/slices/authSlice';
import { UserRole } from '../types';

export const useAuth = () => {
  const auth = useAppSelector((state) => state.auth);
  const dispatch = useAppDispatch();

  const handleLogout = () => {
    dispatch(logout());
  };

  const isAdmin = auth.user?.role === UserRole.ADMIN;
  const isStudent = auth.user?.role === UserRole.STUDENT;
  const isSupervisor = auth.user?.role === UserRole.SUPERVISOR;

  return {
    ...auth,
    isAdmin,
    isStudent,
    isSupervisor,
    logout: handleLogout,
  };
};