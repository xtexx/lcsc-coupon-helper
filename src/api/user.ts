import type { MemberLevel, UserInfo } from "../types/base";
import { fetchApi } from "./base";

interface ApiUserInfoResult {
  customerCode: string;
  nickName: string;
}

interface ApiPlusExpireInfoResult {
  isPlusMember: boolean | null;
  memberLevel: string;
}

export async function fetchCurrentUserInfo(): Promise<UserInfo> {
  const [{ customerCode, nickName }, { isPlusMember, memberLevel }] = await Promise.all([
    fetchApi<ApiUserInfoResult>("https://www.szlcsc.com/cas/user/info"),
    fetchApi<ApiPlusExpireInfoResult>("https://activity.szlcsc.com/v2/plus/expire/info"),
  ]);
  return {
    customerCode,
    nickName,
    isPlus: isPlusMember === true,
    memberLevel: memberLevel as MemberLevel,
  };
}
