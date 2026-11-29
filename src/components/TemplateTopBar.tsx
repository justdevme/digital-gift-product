import Link from "next/link";
import { ContactLink } from "@/components/ContactLink";

type TemplateTopBarProps = {
  /** Background + text colour classes, so each demo keeps its own look. */
  className: string;
  hoverClass?: string;
};

export function TemplateTopBar({ className, hoverClass = "hover:text-white" }: TemplateTopBarProps) {
  return (
    <div className={`flex items-center justify-between gap-4 px-6 py-2 text-[11px] ${className}`}>
      <Link href="/templates" className={`transition-colors ${hoverClass}`}>
        ← quay lại danh sách mẫu
      </Link>
      <ContactLink className={`font-medium underline underline-offset-2 transition-colors ${hoverClass}`}>
        nhắn để đặt mẫu này →
      </ContactLink>
    </div>
  );
}
