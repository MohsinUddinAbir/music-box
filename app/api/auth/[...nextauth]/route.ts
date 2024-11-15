import NextAuth from "next-auth";
import prisma from "@/app/libs/prisma";
import { getCsrfToken } from "next-auth/react";
import { SigninMessage } from "@/app/utils/SigninMessage";
import CredentialsProvider from "next-auth/providers/credentials";
import { IUser } from "@prisma/client";

const providers = [
  CredentialsProvider({
    name: "Solana",
    credentials: {
      message: {
        label: "Message",
        type: "text",
      },
      signature: {
        label: "Signature",
        type: "text",
      },
    },
    async authorize(credentials, req) {
      try {
        const signinMessage = new SigninMessage(JSON.parse(credentials?.message || "{}"));
        const nextAuthUrl = new URL(process.env.NEXTAUTH_URL || "");
        if (signinMessage.domain.replace("www.", "") !== nextAuthUrl.host) {
          return null;
        }

        const csrfToken = await getCsrfToken({ req: { ...req, body: null } });

        if (signinMessage.nonce !== csrfToken) {
          return null;
        }

        const validationResult = await signinMessage.validate(credentials?.signature || "");

        if (!validationResult) throw new Error("Could not validate the signed message");

        return {
          id: signinMessage.publicKey,
        };
      } catch (e) {
        return null;
      }
    },
  }),
];

const handler = NextAuth({
  providers,
  session: {
    strategy: "jwt",
  },
  secret: process.env.NEXTAUTH_SECRET,
  callbacks: {
    async signIn({ user }) {
      try {
        let newUser = await prisma.user.findUnique({
          where: {
            wallet: user.id,
          },
          include: {
            twitter: true,
            discord: true,
          },
        });
        if (!newUser) {
          newUser = await prisma.user.create({
            data: {
              name: user.id,
              wallet: user.id,
            },
            include: {
              twitter: true,
              discord: true,
            },
          });
        }
        return true;
      } catch (err) {
        return false;
      }
    },
    async jwt({ token, trigger, session }) {
      try {
        if (!token.sub) {
          throw new Error("Unauthorized!");
        }
        if (trigger === "update" && session?.user) {
          token.user = session.user;
        }
        if (!token.user) {
          let newUser = await prisma.user.findUnique({
            where: {
              wallet: token.sub,
            },
            include: {
              twitter: true,
              discord: true,
            },
          });
          if (newUser) {
            token.user = newUser;
          } else {
            throw new Error("User not found!");
          }
        }
        return token;
      } catch (err) {
        throw new Error("Something went wrong!");
      }
    },
    async session({ session, token }) {
      // @ts-ignore
      session.publicKey = token;
      session.user = token.user as IUser;
      // if (!session.user.avatar)
      //   session.user.avatar = `https://ui-avatars.com/api/?name=${token.sub}&background=random`
      return session;
    },
  },
  debug: process.env.NODE_ENV !== "production",
});

export { handler as GET, handler as POST };
