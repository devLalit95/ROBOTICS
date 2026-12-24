import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { useAuth } from './AuthContext';
import profileService, { toViewModel, toDTO } from '../services/profileService';

const ProfileContext = createContext(null);

/**
 * Single source of truth for the authenticated student's profile.
 * Fetches /api/students/me once per session, shares it across all pages,
 * and invalidates on logout / account switch.
 */
export const ProfileProvider = ({ children }) => {
  const { user, isAuthenticated } = useAuth();
  const isStudent = isAuthenticated && user?.role === 'STUDENT';

  const [profile, setProfile] = useState(null);       // raw StudentProfileDTO
  const [completion, setCompletion] = useState(null); // { completionPercentage, hasProfile }
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [version, setVersion] = useState(0);          // bumped on every profile change
  const requestRef = useRef(0);

  const refresh = useCallback(async () => {
    if (!isStudent) {
      setProfile(null);
      setCompletion(null);
      setError('');
      return null;
    }
    const requestId = ++requestRef.current;
    setLoading(true);
    setError('');
    try {
      const [profileData, completionData] = await Promise.all([
        profileService.getMyProfile(),
        profileService.getCompletion().catch(() => null),
      ]);
      if (requestId !== requestRef.current) return profileData;
      setProfile(profileData);
      setCompletion(completionData);
      return profileData;
    } catch (failure) {
      if (requestId === requestRef.current) {
        setError(failure.message);
        setProfile(null);
      }
      return null;
    } finally {
      if (requestId === requestRef.current) setLoading(false);
    }
  }, [isStudent]);

  // (Re)load whenever the authenticated student changes; clears state on logout.
  useEffect(() => {
    const timer = setTimeout(refresh, 0);
    return () => clearTimeout(timer);
  }, [refresh, user?.id, user?.email]);

  /** Saves a flat form payload; creates the profile first if none exists. */
  const save = useCallback(async (form) => {
    const dto = toDTO(form, profile);
    const saved = profile
      ? await profileService.updateMyProfile(dto)
      : await profileService.createMyProfile(dto);
    setProfile(saved);
    setVersion((current) => current + 1);
    profileService.getCompletion().then(setCompletion).catch(() => {});
    return saved;
  }, [profile]);

  const view = useMemo(() => toViewModel(profile, user), [profile, user]);

  const value = useMemo(() => ({
    profile,          // raw DTO (or null when no profile exists yet)
    view,             // flat view model for forms/display
    completion,       // backend completion data
    completionPercentage: completion?.completionPercentage ?? null,
    hasProfile: completion?.hasProfile ?? Boolean(profile),
    loading,
    error,
    version,          // increments on save — use as a query-invalidation key
    refresh,
    save,
  }), [profile, view, completion, loading, error, version, refresh, save]);

  return <ProfileContext.Provider value={value}>{children}</ProfileContext.Provider>;
};

export const useProfile = () => {
  const context = useContext(ProfileContext);
  if (!context) {
    throw new Error('useProfile must be used within a ProfileProvider');
  }
  return context;
};

export default ProfileContext;
