import axios from "axios";
import NextAuth from "next-auth/next";
import CredentialsProvider from "next-auth/providers/credentials";

const handler = NextAuth({
  pages: {
    signIn: "/login",
  },

  jwt: {
    maxAge: 30,
  },

  callbacks: {
    async jwt({ trigger, user, token, session }) {
      if (user) {
        token = user;
      } else if (trigger === "update") {
        token = session;
      }
      return token;
    },

    async session({ session, token }) {
      if (token) {
        session = token;
      }
      return session;
    },
  },

  providers: [
    CredentialsProvider({
      async authorize({ via, ...credentials }) {
        try {
          if (via === "google") {
            const { data } = await axios.post(
              process.env.NEXT_PUBLIC_API_URL + "/oauth/google/",
              {
                access_token: credentials.access_token,
              }
            );
            return data;
          } else if (via === "facebook") {
            const { data } = await axios.post(
              process.env.NEXT_PUBLIC_API_URL + "/oauth/facebook/",
              {
                access_token: credentialResponse.accessToken,
              }
            );
            return data;
          } else if (via === "credentials") {
            const { data } = await axios.post(
              process.env.NEXT_PUBLIC_API_URL + "/oauth/otp-login/",
              credentials
            );
            return data;
          }
        } catch (error) {
          console.log({ error });
          return null;
        }
      },
    }),
  ],
});

export { handler as GET, handler as POST };
