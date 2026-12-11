import {
  Headset,
  PhoneCall,
  Globe,
  ArrowUpRight,
  Dumbbell,
} from "lucide-react";
import { FaWhatsapp } from "react-icons/fa";

export default function Footer() {
  const supportNumber = "8881970855";
  const websiteUrl = "https://gym-hisaab.vercel.app/";

  const supportOptions = [
    {
      title: "Chat with us",
      description: "Get help on WhatsApp",
      icon: FaWhatsapp,
      href: `https://wa.me/91${supportNumber}?text=${encodeURIComponent(
        "Hi, I need help with GymHisaab."
      )}`,
      external: true,
    },
    {
      title: "Talk to us",
      description: "Connect with our support team",
      icon: PhoneCall,
      href: `tel:+91${supportNumber}`,
      external: false,
    },
    {
      title: "Explore GymHisaab",
      description: "Discover features, plans and more",
      icon: Globe,
      href: websiteUrl,
      external: true,
    },
  ];

  return (
    <footer className="pb-4 pt-4">
      <div className="overflow-hidden rounded-2xl border
        border-gray-200 bg-white">

        {/* Support Header */}
        <div className="flex items-center gap-3 px-4 pt-4">
          <div className="flex h-11 w-11 shrink-0
            items-center justify-center rounded-xl
            bg-[#8BC34A]/15 text-[#52772D]">
            <Headset size={23} />
          </div>

          <div>
            <h3 className="text-base font-semibold text-gray-900">
              How can we help you?
            </h3>

            <p className="mt-0.5 text-xs text-gray-500">
              A little help goes a long way.
            </p>
          </div>
        </div>

        {/* Support Options */}
        <div className="grid grid-cols-1 gap-1 p-3
          lg:grid-cols-3 lg:gap-3">
          {supportOptions.map((option) => {
            const Icon = option.icon;

            return (
              <a
                key={option.title}
                href={option.href}
                target={option.external ? "_blank" : undefined}
                rel={
                  option.external
                    ? "noopener noreferrer"
                    : undefined
                }
                className="group flex items-center gap-3
                  rounded-xl p-3 transition-all
                  hover:bg-[#F5F8F1]
                  lg:border lg:border-gray-100"
              >
                <div className="flex h-10 w-10 shrink-0
                  items-center justify-center rounded-xl
                  bg-[#F5F7F3] text-[#52772D]
                  transition-colors group-hover:bg-[#8BC34A]/20">
                  <Icon size={19} />
                </div>

                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-gray-800">
                    {option.title}
                  </p>

                  <p className="mt-0.5 text-xs leading-relaxed text-gray-500">
                    {option.description}
                  </p>
                </div>

                <ArrowUpRight
                  size={15}
                  className="shrink-0 text-gray-400
                    transition-transform
                    group-hover:-translate-y-0.5
                    group-hover:translate-x-0.5
                    group-hover:text-[#52772D]"
                />
              </a>
            );
          })}
        </div>

        {/* Brand Footer */}
        <div className="flex flex-wrap items-center
          justify-between gap-2 border-t border-gray-100
          bg-[#FAFBFA] px-4 py-3">

          <div className="flex items-center gap-1.5">
            <Dumbbell size={15} className="text-[#8BC34A]" />

            <span className="text-xs font-bold text-gray-700">
              GymHisaab
            </span>

            <span className="text-xs text-gray-400">
              © {new Date().getFullYear()}
            </span>
          </div>

          <p className="text-[11px] text-gray-500">
            Made for gym owners.
          </p>
        </div>
      </div>
    </footer>
  );
}