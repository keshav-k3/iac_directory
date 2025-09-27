// WorkOS configuration - browser-compatible version
// Note: WorkOS Node SDK is not compatible with browser environment
// We'll use direct API calls for browser-side operations

const WORKOS_CLIENT_ID = import.meta.env.VITE_WORKOS_CLIENT_ID || '';
const WORKOS_REDIRECT_URI = import.meta.env.VITE_WORKOS_REDIRECT_URI || 'http://localhost:5174';

export interface WorkOSAuthOptions {
  provider: 'github' | 'google' | 'microsoft';
  state?: string;
}

export interface WorkOSUser {
  id: string;
  email: string;
  firstName?: string;
  lastName?: string;
  profilePictureUrl?: string;
  rawAttributes: Record<string, any>;
}

export interface WorkOSProfile {
  id: string;
  idpId: string;
  organizationId?: string;
  connectionId: string;
  connectionType: string;
  email: string;
  firstName?: string;
  lastName?: string;
  rawAttributes: Record<string, any>;
}

/**
 * Generate authorization URL for OAuth flow
 */
export function getAuthorizationUrl(options: WorkOSAuthOptions): string {
  if (!WORKOS_CLIENT_ID) {
    throw new Error('WorkOS Client ID is not configured');
  }

  // Debug logging
  console.log('WorkOS Configuration:', {
    clientId: WORKOS_CLIENT_ID,
    redirectUri: WORKOS_REDIRECT_URI,
    provider: options.provider
  });

  // Construct WorkOS authorization URL manually
  const baseUrl = 'https://api.workos.com/sso/authorize';
  const params = new URLSearchParams({
    client_id: WORKOS_CLIENT_ID,
    redirect_uri: WORKOS_REDIRECT_URI,
    response_type: 'code',
    provider: options.provider,
    ...(options.state && { state: options.state })
  });

  const authUrl = `${baseUrl}?${params.toString()}`;
  console.log('Generated WorkOS Auth URL:', authUrl);
  
  return authUrl;
}

/**
 * Exchange authorization code for user profile
 * Note: This should be handled server-side in a production environment
 */
export async function getProfileAndToken(_code: string): Promise<{
  profile: WorkOSProfile;
  accessToken: string;
}> {
  if (!WORKOS_CLIENT_ID) {
    throw new Error('WorkOS Client ID is not configured');
  }

  // For browser compatibility, we'll throw an error
  // In production, this should be handled by a server-side endpoint
  throw new Error('getProfileAndToken should be handled server-side. Use Supabase OAuth instead.');
}

/**
 * Get user information from WorkOS profile
 */
export function getUserFromProfile(profile: WorkOSProfile): WorkOSUser {
  return {
    id: profile.id,
    email: profile.email,
    firstName: profile.firstName,
    lastName: profile.lastName,
    profilePictureUrl: profile.rawAttributes?.picture || profile.rawAttributes?.avatar_url,
    rawAttributes: profile.rawAttributes,
  };
}

/**
 * Validate WorkOS configuration
 * Disabled to force Supabase OAuth usage
 */
export function validateWorkOSConfig(): boolean {
  return false; // Disabled WorkOS authentication
}

// WorkOS instance removed for browser compatibility