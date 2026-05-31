import { withAuth } from "next-auth/middleware";

export default withAuth({
  pages: {
    signIn: "/login",
  },
});

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/decks/:path*",
    "/review/:path*",
    "/generate/:path*",
    "/stats/:path*",
  ],
};
