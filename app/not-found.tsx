import type { Metadata } from "next";
import ErrorScreen from "@/components/ErrorScreen";

export const metadata: Metadata = {
  title: "ページが見つかりません｜恋ことみくじ",
  robots: { index: false },
};

export default function NotFound() {
  return (
    <ErrorScreen mark="404" title="ページが見つかりません">
      <p>
        お探しのページは、移動したか、なくなってしまったようです。
        <br />
        アドレスにまちがいがないか、もう一度たしかめてみてね。
      </p>
    </ErrorScreen>
  );
}
