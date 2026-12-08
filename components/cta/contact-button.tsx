import type {
  AnchorHTMLAttributes,
  ButtonHTMLAttributes,
  MouseEventHandler,
  ReactNode,
} from "react";
import { track } from "@/lib/analytics";

type ContactButtonProps = {
  variant: "primary" | "outline" | "whatsapp" | "call";
  size?: "sm" | "md" | "lg" | "icon";
  icon?: ReactNode;
  children: ReactNode;
  className?: string;
  "aria-label"?: string;
  "aria-hidden"?: boolean;
  tabIndex?: number;
};

type ContactLinkProps = ContactButtonProps &
  Pick<AnchorHTMLAttributes<HTMLAnchorElement>, "target" | "rel" | "title"> & {
    href: string;
    onClick?: MouseEventHandler<HTMLAnchorElement>;
  };

type ContactActionProps = ContactButtonProps &
  Pick<ButtonHTMLAttributes<HTMLButtonElement>, "type" | "disabled"> & {
    href?: never;
    onClick: MouseEventHandler<HTMLButtonElement>;
  };

type Props = ContactLinkProps | ContactActionProps;

const variants = {
  primary: "bg-gold text-night hover:bg-[#d8b45d]",
  outline: "border border-gold/60 bg-transparent text-ivory hover:bg-ivory/10",
  whatsapp: "bg-[#25D366] text-white hover:bg-[#20bd5a]",
  call: "bg-emerald text-ivory hover:bg-jade",
};

const sizes = {
  sm: "min-h-12 px-4 text-base",
  md: "min-h-12 px-5 text-base",
  lg: "min-h-14 px-7 text-lg",
  icon: "size-14 min-h-14 min-w-14 p-0",
};

const labels = {
  primary: "বুকিং অনুরোধ শুরু করুন",
  outline: "যোগাযোগ করুন",
  whatsapp: "WhatsApp-এ কথা বলুন",
  call: "ফোনে যোগাযোগ করুন",
};

export function ContactButton(props: Props) {
  const {
    variant,
    size = "md",
    icon,
    children,
    className = "",
    "aria-label": ariaLabel,
  } = props;
  const classes = `inline-flex min-h-12 min-w-12 items-center justify-center gap-2 rounded-full font-semibold whitespace-nowrap transition-colors duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold disabled:pointer-events-none disabled:opacity-50 ${variants[variant]} ${sizes[size]} ${className}`;
  const content = (
    <>
      {icon}
      {children}
    </>
  );

  if (typeof props.href === "string") {
    return (
      <a
        href={props.href}
        target={props.target}
        rel={props.rel}
        title={props.title}
        onClick={(event) => {
          props.onClick?.(event);
          if (variant === "call") track("call_click");
          if (variant === "whatsapp") track("whatsapp_click");
        }}
        aria-label={ariaLabel ?? labels[variant]}
        aria-hidden={props["aria-hidden"]}
        tabIndex={props.tabIndex}
        className={classes}
      >
        {content}
      </a>
    );
  }

  return (
    <button
      type={props.type ?? "button"}
      onClick={props.onClick}
      disabled={props.disabled}
      aria-label={ariaLabel ?? labels[variant]}
      aria-hidden={props["aria-hidden"]}
      tabIndex={props.tabIndex}
      className={classes}
    >
      {content}
    </button>
  );
}
