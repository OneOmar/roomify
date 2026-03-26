import puter from "@heyputer/puter.js";

// Sign-in
export const signIn = () => puter.auth.signIn();

// Sign-out
export const signOut = () => puter.auth.signOut();

// Get the current user
export const getCurrentUser = async () => {
  try {
    const user = await puter.auth.getUser();
    return user ?? null;
  } catch (error) {
    console.error("Failed to fetch current user", error); // optional debug
    return null;
  }
};