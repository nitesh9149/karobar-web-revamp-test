import axios from "axios";
import CredentialsProvider from "next-auth/providers/credentials";

const authConfig = {
  pages: {
    signIn: "/login",
  },
  callbacks: {
    async jwt({ trigger, user, token, session }) {
      console.log({ trigger, user, session, user });
      if (user) {
        token.idx = user.idx;
        token.name = user.name;
        token.token = user.token;
        token.businesses = user.businesses;
        token.phoneNumber = user.phone_number;
        token.socialAccounts = user.social_accounts;
        token.photo = user.photo;
      } else if (trigger === "update") {
        token.name = session.user.name;
        token.email = session.user.email;
        token.photo = session.user.photo;
        token.socialAccounts = session.user.socialAccounts;
        token.phoneNumber = session.user.phoneNumber;
        token.businesses = session.user.businesses;
      }
      return token;
    },

    async session({ session, token }) {
      console.log({ session, token });
      if (token) {
        session.user.idx = token.idx;
        session.user.token = token.token;
        session.user.photo = token.photo;
        session.user.email = token.email;
        session.user.socialAccounts = token.socialAccounts;
        session.user.phoneNumber = token.phoneNumber;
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

          if (via === "qr") {
            const token = credentials.token;
            const { data } = await axios.get(
              process.env.NEXT_PUBLIC_API_URL + "/user/",
              {
                headers: {
                  Authorization: `Token ${token}`,
                },
              }
            );

            return { ...data, token };
          } else {
            const { data } = await axios.post(
              process.env.NEXT_PUBLIC_API_URL + relativeUrl,
              payload
            );
            return data;
          }
        } catch (error) {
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
