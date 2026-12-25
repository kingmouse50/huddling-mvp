import { shell } from "@/lib/so/page";

// 인터넷이 끊겼을 때의 화면. 휴대폰에 미리 담아 두고, 끊긴 채로 열면 public/sw.js가 꺼내 보여 줘요
export async function GET() {
  return shell({ s: "off" });
}
