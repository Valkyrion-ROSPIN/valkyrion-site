import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function getAuthSession() {
  try {
    const session = await auth();
    return session;
  } catch (error) {
    console.error('Error getting auth session:', error);
    return null;
  }
}

/**
 * Get the current user from session, handling both demo users and database users
 */
export async function getCurrentUser() {
  const session = await getAuthSession();
  if (!session?.user?.id) {
    console.error('getCurrentUser: No session or user ID');
    return null;
  }

  console.log('getCurrentUser: Session user:', { 
    id: session.user.id, 
    role: session.user.role, 
    email: session.user.email 
  });

  // Check if this is a demo user (ID starts with 'demo-')
  const isDemoUser = session.user.id?.startsWith('demo-') || false;
  
  if (isDemoUser) {
    // For demo users, create a user object from session data
    const demoUser = {
      id: session.user.id,
      email: session.user.email || '',
      name: session.user.name || '',
      role: (session.user.role || '').toUpperCase() as 'ADMIN' | 'COMMANDER' | 'ANALYST' | 'VIEWER',
      divisionId: session.user.divisionId || null,
      status: 'ACTIVE' as const,
    };
    console.log('getCurrentUser: Returning demo user:', demoUser);
    return demoUser;
  } else {
    // For database users, fetch from database
    try {
      const user = await prisma.user.findUnique({
        where: { id: session.user.id },
      });
      if (user) {
        console.log('getCurrentUser: Returning database user:', { id: user.id, role: user.role });
      } else {
        console.error('getCurrentUser: User not found in database:', session.user.id);
      }
      return user;
    } catch (error) {
      console.error('Error fetching user from database:', error);
      return null;
    }
  }
}
