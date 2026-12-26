import Link from "next/link";
import Logo from "@/components/Logo";

const LINKS = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About us" },
  { href: "/my-orders", label: "My orders" },
  { href: "/contact", label: "Contact" },
];

const Footer = () => (
  <footer id="footer" className="fresh bg-fresh-ink text-white">
    <div className="mx-auto flex max-w-[1280px] flex-col gap-8 px-5 py-14 md:flex-row md:justify-between md:gap-16">
      <div className="max-w-[400px]">
        <p className="mb-3"><Logo /></p>
        <p className="text-[#b9cdc2]">Fresh meals, cooked by our chefs and delivered to your door.</p>
      </div>
      <nav aria-label="Footer" className="flex flex-col">
        {LINKS.map((link) => (
          <Link key={link.href} href={link.href} className="py-1.5 hover:underline">
            {link.label}
          </Link>
        ))}
      </nav>
      <address className="not-italic leading-8">
        123 Food Street, Flavor City
        <br />
        <a href="tel:+15551234567" className="hover:underline">+1 (555) 123-4567</a>
        <br />
        <a href="mailto:hello@foodflow.com" className="hover:underline">hello@foodflow.com</a>
      </address>
    </div>
  </footer>
);

export default Footer;
