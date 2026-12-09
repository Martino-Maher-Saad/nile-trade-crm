import {
  fetchProfileDataById,
  signInWithEmail,
  signOutFromSupabase,
} from "./authDataSource";
import { mapProfileToUser } from "./authMapper";

export const loginUser = async (email, password) => {
  const authData = await signInWithEmail(email, password);
  const user = await getUserProfile(authData.user.id);
  return user;
};

export const getUserProfile = async (userId) => {
  const rawProfile = await fetchProfileDataById(userId);
  const user = mapProfileToUser(rawProfile);
  if (!user || !user.isActive) {
    await signOutFromSupabase();
    throw new Error("This account is not active or not in users");
  }

  return user;
};

export const logoutUser = async () => {
  await signOutFromSupabase();
};
