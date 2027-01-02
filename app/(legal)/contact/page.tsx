import type { Metadata } from "next";
import Link from "next/link";
import LegalPage from "@/components/LegalPage";
import { withSeo } from "@/lib/seo";
import { OPERATOR, SITE_NAME } from "@/lib/site";
import { turnstileSiteKey } from "@/lib/turnstile";
import ContactForm from "./ContactForm";

// Prerendered once at build time and edge-cached (public Cache-Control
// from middleware / lib/cache-headers.ts); nothing personal on this page.
export const dynamic = "force-static";

// withSeo adds canonical + og:url/og:title/og:description + twitter tags
export const metadata: Metadata = withSeo("/contact", {
  title: `お問い合わせ｜${SITE_NAME}`,
  description: `${SITE_NAME}へのご質問、不具合の報告、投稿の削除のご依頼はこちらから。内容を確認のうえ、運営者が順番に対応します。`,
});

export default function ContactPage() {
  return (
    <LegalPage
      title="お問い合わせ"
      lead="ご質問、不具合の報告、結果ページの削除のご依頼などはこちらからどうぞ。"
      showUpdated={false}
      path="/contact"
      description={`${SITE_NAME}へのご質問、不具合の報告、投稿の削除のご依頼はこちらから。内容を確認のうえ、運営者が順番に対応します。`}
    >
      <p>
        送信の前に、<Link href="/faq" prefetch={false}>よくある質問</Link>
        もご覧ください。お返事が必要な場合は、メールアドレスをご入力ください。内容によってはお返事できない場合や、お時間をいただく場合があります。
      </p>
      <p>
        メールでもご連絡いただけます：
        <a href={`mailto:${OPERATOR.email}`}>{OPERATOR.email}</a>
      </p>
      <ContactForm siteKey={turnstileSiteKey()} />
    </LegalPage>
  );
}
