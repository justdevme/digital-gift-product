import { CONTACT_URL } from "@/lib/contact";

type ContactLinkProps = {
  children: React.ReactNode;
  className?: string;
};

/** Link to the shop's chat. Renders nothing until NEXT_PUBLIC_CONTACT_URL is configured. */
export function ContactLink({ children, className }: ContactLinkProps) {
  if (!CONTACT_URL) return null;
  return (
    <a href={CONTACT_URL} target="_blank" rel="noopener noreferrer" className={className}>
      {children}
    </a>
  );
}
