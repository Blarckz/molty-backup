import { withAuth } from "next-auth/middleware";

export default withAuth({
  pages: {
    signIn: "/login",
  },
});

// Protect these routes - require login
export const config = {
  matcher: [
    "/dashboard/:path*",
    "/inventory/:path*",
    "/settings/:path*",
  ],
};
