import util from "@/libs/util.js";

// 管理端登录提示：CSRF Cookie 可读、非凭证，仅用于判断是否进入登录初始化流程
export const ADMIN_CSRF_COOKIE = "admin_csrf";

export const hasAdminSessionHint = () =>
  Boolean(util.cookies.getCookie(ADMIN_CSRF_COOKIE));

export const clearAdminAuthCookies = () => {
  util.cookies.removeCookie(ADMIN_CSRF_COOKIE);
};
