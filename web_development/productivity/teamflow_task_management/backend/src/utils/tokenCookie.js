const COOKIE_NAME = process.env.JWT_COOKIE_NAME || "teamflow_session";
const ONE_DAY = 24 * 60 * 60 * 1000;

const getCookieOptions = () => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
  maxAge: Number(process.env.JWT_COOKIE_DAYS || 7) * ONE_DAY,
  path: "/",
});

const setAuthCookie = (res, token) => {
  res.cookie(COOKIE_NAME, token, getCookieOptions());
};

const clearAuthCookie = (res) => {
  res.clearCookie(COOKIE_NAME, {
    ...getCookieOptions(),
    maxAge: undefined,
  });
};

module.exports = {
  COOKIE_NAME,
  clearAuthCookie,
  setAuthCookie,
};
