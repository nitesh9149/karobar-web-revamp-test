import axios from "axios";
import CredentialsProvider from "next-auth/providers/credentials";

const authConfig = {
  pages: {
    signIn: "/login",
  },

  jwt: {
    maxAge: 30,
  },

  callbacks: {
    async jwt({ trigger, user, token, session }) {
      console.log("inside jwt", { trigger, user, token, session });
      if (user) {
        token.idx = user.idx;
        token.name = user.name;
        token.token = user.token;
        token.businesses = user.businesses;
      } else if (trigger === "update") {
        token.name = session.user.name;
        token.businesses = session.user.businesses;
      }
      return token;
    },

    async session({ session, token }) {
      console.log("inside session", { session, token });
      if (token) {
        session.user.idx = token.idx;
        session.user.token = token.token;
        session.user.businesses = token.businesses;
      }
      return session;
    },
  },

  providers: [
    CredentialsProvider({
      async authorize({ via, ...credentials }) {
        try {
          let relativeUrl;
          let payload = {};
          switch (via) {
            case "google": {
              relativeUrl = "/oauth/google/";
              payload = {
                access_token: credentials.access_token,
              };
              break;
            }
            case "facebook":
              {
                relativeUrl = "/oauth/facebook/";
                payload = {
                  access_token: credentialResponse.accessToken,
                };
              }
              break;
            case "credentials":
              relativeUrl = "/oauth/otp-login/";
              payload = {
                phone_number: credentials.phone_number,
                otp: credentials.otp,
              };
              break;
          }

          const { data } = await axios.post(
            process.env.NEXT_PUBLIC_API_URL + relativeUrl,
            payload
          );

          return data;
        } catch (error) {
          console.log(error?.response?.data);
          throw new Error(
            error?.response?.data?.otp?.[0] ||
              error?.response?.data?.detail ||
              "Something went wrong"
          );
        }
      },
    }),
  ],
};

export { authConfig };
