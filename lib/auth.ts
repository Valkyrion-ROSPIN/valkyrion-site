import NextAuth from 'next-auth';
import Credentials from 'next-auth/providers/credentials';
import { prisma } from './prisma';
import * as bcrypt from 'bcryptjs';

export const { handlers, auth, signIn, signOut } = NextAuth({
  providers: [
    Credentials({
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          return null;
        }

        // Demo mode: Allow login without database for development
        const demoUsers = [
          {
            email: 'admin@valkyrion.ops',
            password: 'Admin123!',
            user: {
              id: 'demo-admin-001',
              email: 'admin@valkyrion.ops',
              name: 'Admin User',
              role: 'ADMIN',
              divisionId: 'demo-div-001',
            },
          },
          {
            email: 'commander.east@valkyrion.ops',
            password: 'Commander123!',
            user: {
              id: 'demo-commander-001',
              email: 'commander.east@valkyrion.ops',
              name: 'Eastern Commander',
              role: 'COMMANDER',
              divisionId: 'demo-div-001',
            },
          },
          {
            email: 'analyst.bs@valkyrion.ops',
            password: 'Analyst123!',
            user: {
              id: 'demo-analyst-001',
              email: 'analyst.bs@valkyrion.ops',
              name: 'Black Sea Analyst',
              role: 'ANALYST',
              divisionId: 'demo-div-002',
            },
          },
          {
            email: 'viewer.demo@valkyrion.ops',
            password: 'Viewer123!',
            user: {
              id: 'demo-viewer-001',
              email: 'viewer.demo@valkyrion.ops',
              name: 'Demo Viewer',
              role: 'VIEWER',
              divisionId: 'demo-div-002',
            },
          },
        ];

        // Check demo users first
        const demoUser = demoUsers.find(
          (u) => u.email === credentials.email && u.password === credentials.password
        );

        if (demoUser) {
          console.log('Demo mode: Authenticated user', demoUser.user.email);
          return demoUser.user;
        }

        // Try database authentication
        let user;
        try {
          // Check if Prisma is actually available (not mocked)
          if (prisma && typeof prisma.$connect === 'function') {
            await prisma.$connect().catch(() => {
              // If connection fails, return null (database not set up)
              return null;
            });
            
            user = await prisma.user.findUnique({
              where: { email: credentials.email as string },
              include: { division: true },
            });

            if (user && user.status === 'ACTIVE') {
              const isValid = await bcrypt.compare(
                credentials.password as string,
                user.passwordHash
              );
              if (isValid) {
                return {
                  id: user.id,
                  email: user.email,
                  name: user.name,
                  role: user.role,
                  divisionId: user.divisionId,
                };
              }
            }
          }
        } catch (error) {
          console.error('Database error in auth:', error);
          // Fall through to return null
        }

        return null;
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }: any) {
      if (user) {
        token.id = user.id;
        token.role = user.role;
        token.divisionId = user.divisionId;
      }
      return token;
    },
    async session({ session, token }: any) {
      if (session.user) {
        session.user.id = token.id as string;
        // Ensure role is uppercase and properly set
        session.user.role = String(token.role || '').toUpperCase() as string;
        session.user.divisionId = token.divisionId as string | null;
        console.log('Session callback: Setting user role', { 
          id: session.user.id, 
          role: session.user.role, 
          tokenRole: token.role 
        });
      }
      return session;
    },
  },
  pages: {
    signIn: '/login',
  },
  session: {
    strategy: 'jwt',
  },
  secret: process.env.NEXTAUTH_SECRET || 'valkyrion-ops-secret-key-change-in-production',
});

// Legacy export for compatibility
export const authOptions = {};
