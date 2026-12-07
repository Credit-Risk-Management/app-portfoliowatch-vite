import { $global, $auth, $user, $organization } from '@src/signals';
import { getCurrentUser } from '@src/api/auth.api';
import {
  signInWithEmailAndPassword,
  sendPasswordResetEmail,
  signInWithGoogle,
  signOut as firebaseSignOut,
  getIdToken,
  onAuthStateChanged,
  auth,
} from './firebase';

const getLoginErrorMessage = (error) => {
  const code = error?.code;

  switch (code) {
    case 'auth/wrong-password':
    case 'auth/invalid-credential':
    case 'auth/invalid-login-credentials':
      return 'Incorrect email or password.';
    case 'auth/user-not-found':
      return 'No account found with this email address.';
    case 'auth/too-many-requests':
      return 'Too many failed attempts. Please try again later.';
    case 'auth/user-disabled':
      return 'This account has been disabled.';
    case 'auth/invalid-email':
      return 'Please enter a valid email address.';
    default:
      return error?.message || 'Login failed. Please try again.';
  }
};

/**
 * Initialize auth listener
 * Listens to Firebase auth state changes and updates signals accordingly
 */
export const initAuthListener = () => {
  $global.value = { ...$global.value, isLoading: true };

  return onAuthStateChanged(async (firebaseUser) => {
    if (firebaseUser) {
      $global.value = { ...$global.value, isLoading: true };

      try {
        // Get Firebase ID token
        const token = await firebaseUser.getIdToken();

        // Fetch user data from backend
        const response = await getCurrentUser(token);

        // Handle both response structures: {data: {...}} or direct {user, organization}
        const responseData = response?.data || response;

        if (responseData && (responseData.user || responseData.data?.user)) {
          const user = responseData.user || responseData.data?.user;
          const organization = responseData.organization || responseData.data?.organization;

          // Update signals
          $auth.value = {
            user: firebaseUser,
            token,
            isLoading: false,
          };

          $user.value = {
            id: user.id,
            email: user.email,
            name: user.name,
            organizationId: user.organizationId,
            role: user.role,
            isSuperAdmin: Boolean(user.isSuperAdmin),
          };

          $organization.value = {
            id: organization.id,
            name: organization.name,
            industry: organization.industry,
          };

          // User is logged in - ensure isSignedIn is set to true
          $global.value = {
            ...$global.value,
            isLoading: false,
            isSignedIn: true,
          };
        } else {
          // Backend call succeeded but response structure is unexpected
          // Still set isSignedIn to true since user is authenticated with Firebase
          $auth.value = {
            user: firebaseUser,
            token,
            isLoading: false,
          };
          $global.value = {
            ...$global.value,
            isLoading: false,
            isSignedIn: true,
          };
        }
      } catch (error) {
        console.error('Error fetching user data:', error);
        // User is signed in with Firebase but not in backend — sign out so login can retry cleanly
        try {
          await firebaseSignOut();
        } catch (signOutError) {
          console.error('Error signing out after failed backend verification:', signOutError);
        }

        $global.value = {
          ...$global.value,
          isLoading: false,
          isSignedIn: false,
        };
        $auth.value = { user: null, token: null, isLoading: false };
        $user.value = {};
        $organization.value = {};
      }
    } else {
      // User is signed out
      $global.value = {
        ...$global.value,
        isLoading: false,
        isSignedIn: false,
      };
      $auth.value = { user: null, token: null, isLoading: false };
      $user.value = {};
      $organization.value = {};
    }
  });
};

/**
 * Login user with email and password
 */
export const loginUser = async (email, password, rememberMe = true) => {
  try {
    const user = await signInWithEmailAndPassword(email, password, rememberMe);

    // Wait for auth state to be fully updated before returning
    // This ensures the user data is fetched from backend before redirecting
    await waitForAuthStateUpdate();

    return { success: true, user };
  } catch (error) {
    console.error('Login error:', error);

    try {
      await firebaseSignOut();
    } catch (signOutError) {
      console.error('Error signing out after failed login:', signOutError);
    }

    return { success: false, error: getLoginErrorMessage(error) };
  }
};

export const requestPasswordReset = async (email) => {
  const trimmed = String(email || '').trim();
  if (!trimmed) {
    return { success: false, error: 'Enter your email address first.' };
  }
  try {
    await sendPasswordResetEmail(trimmed);
    return { success: true };
  } catch (error) {
    console.error('Password reset error:', error);
    return {
      success: false,
      error: error?.message || 'Could not send reset email. Try again.',
    };
  }
};

/**
 * Login user with Google
 */
export const loginWithGoogle = async () => {
  try {
    const user = await signInWithGoogle();

    // Wait for auth state to be fully updated before returning
    await waitForAuthStateUpdate();

    return { success: true, user };
  } catch (error) {
    console.error('Google login error:', error);

    try {
      await firebaseSignOut();
    } catch (signOutError) {
      console.error('Error signing out after failed Google login:', signOutError);
    }

    return { success: false, error: getLoginErrorMessage(error) };
  }
};

/**
 * Wait for auth state to be fully updated
 * This ensures user data is fetched from backend before proceeding
 */
const waitForAuthStateUpdate = () => new Promise((resolve, reject) => {
  const timeoutId = setTimeout(() => {
    clearInterval(checkInterval);
    reject(new Error('Login timed out. Please try again.'));
  }, 10000);

  const checkInterval = setInterval(() => {
    if ($global.value.isSignedIn && !$global.value.isLoading) {
      clearInterval(checkInterval);
      clearTimeout(timeoutId);
      resolve();
      return;
    }

    // Firebase session cleared and app state settled — backend verification failed
    if (
      !$global.value.isLoading
      && !$global.value.isSignedIn
      && !auth.currentUser
    ) {
      clearInterval(checkInterval);
      clearTimeout(timeoutId);
      reject(new Error('No account found. Please check your credentials or contact your administrator.'));
    }
  }, 100);
});

/**
 * Logout user
 */
export const logoutUser = async () => {
  try {
    await firebaseSignOut();
    // The auth listener will handle clearing signals
    return { success: true };
  } catch (error) {
    console.error('Logout error:', error);
    return { success: false, error: error.message };
  }
};

/**
 * Get current user's Firebase ID token
 */
export const getCurrentToken = async () => {
  try {
    return await getIdToken();
  } catch (error) {
    console.error('Error getting token:', error);
    return null;
  }
};
