/** @type {import('tailwindcss').Config} */

module.exports = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    borderRadius: {
      1: "var(--radius-1)",
      2: "var(--radius-2)",
      3: "var(--radius-3)",
      4: "var(--radius-4)",
      5: "var(--radius-5)",
      6: "var(--radius-6)",
      7: "var(--radius-7)",
      8: "var(--radius-8)",
      full: "9999999px",
      none: "0px",
    },
    fontSize: {
      12: ["0.75rem", 1.33],
      14: ["0.875rem", 1.4],
      16: ["1rem", 1.5],
      18: ["1.125rem", 1.55],
      20: [
        "1.25rem",
        ,
        {
          lineHeight: "1.4",
          letterSpacing: "-0.2px",
        },
      ],
      24: [
        "1.5rem",
        ,
        {
          lineHeight: "1.3",
          letterSpacing: "-0.2px",
        },
      ],
      32: [
        "2rem",
        {
          lineHeight: "1.3",
          letterSpacing: "-0.3px",
        },
      ],
      36: [
        "2.25rem",
        {
          lineHeight: "1.3",
          letterSpacing: "-0.54px",
        },
      ],
    },
    fill: {
      tertiary: "var(--neutral-3)",
    },
    ringColor: {
      focus: "var(--primary-alpha-8)",
    },
    ringOffsetColor: {
      soft: "var(--primary-3)",
    },
    boxShadow: {
      1: "var(--shadow-1)",
      2: "var(--shadow-2)",
      3: "var(--shadow-3)",
      4: "var(--shadow-4)",
      5: "var(--shadow-5)",
      6: "var(--shadow-6)",
      button: "var(--shadow-button)",
      "button-active": "var(--shadow-button-active)",
    },
    extend: {
      backgroundColor: {
        overlay: {
          overlay: "var(--overlay)",
        },
        secondary: "var(--neutral-2)",
        tertiary: "var(--neutral-3)",
        background: "var(--neutral-1)",
        fill: {
          DEFAULT: "var(--neutral-9)",
          active: "var(--neutral-10)",
          disabled: "var(--neutral-alpha-3)",
          hover: "var(--neutral-10)",
          blue: {
            DEFAULT: "var(--blue-9)",
            active: "var(--blue-11)",
            hover: "var(--blue-10)",
          },
          cyan: {
            DEFAULT: "var(--cyan-9)",
            active: "var(--cyan-11)",
            hover: "var(--cyan-10)",
          },
          error: {
            DEFAULT: "var(--error-9)",
            active: "var(--error-10)",
            hover: "var(--error-10)",
          },
          info: {
            DEFAULT: "var(--info-9)",
            active: "var(--info-10)",
            hover: "var(--info-10)",
          },
          orange: {
            DEFAULT: "var(--orange-9)",
            active: "var(--orange-11)",
            hover: "var(--orange-10)",
          },
          primary: {
            DEFAULT: "var(--primary-9)",
            active: "var(--primary-11)",
            disabled: "var(--neutral-alpha-3)",
            hover: "var(--primary-10)",
          },
          secondary: {
            DEFAULT: "var(--secondary-9)",
            active: "var(--secondary-11)",
            hover: "var(--secondary-10)",
          },
          success: {
            DEFAULT: "var(--success-9)",
            active: "var(--success-10)",
            hover: "var(--success-10)",
          },
          warning: {
            active: "var(--warning-10)",
            hover: "var(--warning-10)",
            DEFAULT: "var(--warning-9)",
          },
        },
        surface: {
          DEFAULT: "var(--neutral-alpha-3)",
          active: "var(--neutral-alpha-5)",
          disabled: "var(--neutral-alpha-3)",
          hover: "var(--neutral-alpha-4)",
          separator: "var(--neutral-alpha-5)",
          blue: {
            DEFAULT: "var(--blue-alpha-3)",
            active: "var(--blue-alpha-5)",
            hover: "var(--blue-alpha-4)",
          },
          cyan: {
            DEFAULT: "var(--cyan-alpha-3)",
            active: "var(--cyan-alpha-5)",
            hover: "var(--cyan-alpha-4)",
          },
          error: {
            DEFAULT: "var(--error-alpha-3)",
            active: "var(--error-alpha-5)",
            hover: "var(--error-alpha-4)",
          },
          info: {
            DEFAULT: "var(--info-alpha-3)",
            active: "var(--info-alpha-5)",
            hover: "var(--info-alpha-4)",
          },
          orange: {
            DEFAULT: "var(--orange-alpha-3)",
            active: "var(--orange-alpha-5)",
            hover: "var(--orange-alpha-4)",
          },
          primary: {
            DEFAULT: "var(--primary-alpha-3)",
            active: "var(--primary-alpha-5)",
            hover: "var(--primary-alpha-4)",
          },
          secondary: {
            DEFAULT: "var(--secondary-alpha-3)",
            active: "var(--secondary-alpha-5)",
            hover: "var(--secondary-alpha-4)",
          },
          success: {
            DEFAULT: "var(--success-alpha-3)",
            active: "var(--success-alpha-5)",
            hover: "var(--success-alpha-4)",
          },
          warning: {
            DEFAULT: "var(--warning-alpha-3)",
            active: "var(--warning-alpha-5)",
            hover: "var(--warning-alpha-4)",
          },
        },
      },
      borderColor: {
        focus: {
          DEFAULT: "var(--primary-alpha-8)",
          soft: "var(--primary-3)",
        },
        blue: "var(--blue-alpha-6)",
        cyan: "var(--cyan-alpha-6)",
        disabled: "var(--neutral-alpha-6)",
        error: "var(--error-alpha-6)",
        hover: "var(--neutral-alpha-6)",
        info: "var(--info-alpha-6)",
        inverse: {
          DEFAULT: "var(--neutral-alpha-10)",
          active: "var(--neutral-alpha-12)",
          hover: "var(--neutral-alpha-11)",
        },
        orange: "var(--orange-alpha-6)",
        primary: "var(--primary-alpha-6)",
        secondary: "var(--secondary-alpha-6)",
        success: "var(--success-alpha-6)",
        warning: "var(--warning-alpha-6)",
        border: "var(--neutral-alpha-5)",
        soft: "var(--neutral-alpha-3)",
      },
      textColor: {
        icon: {
          active: "var(--neutral-12)",
          blue: "var(--blue-9)",
          cyan: "var(--cyan-9)",
          disabled: "var(--neutral-7)",
          error: "var(--error-9)",
          hover: "var(--neutral-12)",
          info: "var(--info-9-Main)",
          inverse: "var(--white)",
          orange: "var(--orange-9)",
          primary: {
            DEFAULT: "var(--primary-9-Main)",
            "on-bg-fill": "var(--white)",
          },
          secondary: {
            DEFAULT: "var(--secondary-9)",
            "on-bg-fill": "var(--white)",
          },
          success: "var(--success-9)",
          warning: "var(--warning-9)",
          icon: "var(--neutral-11)",
        },
        default: {
          DEFAULT: "var(--neutral-12)",
          secondary: "var(--neutral-11)",
          tertiary: "var(--neutral-10)",
        },
        disabled: "var(--neutral-alpha-8)",
        primary: {
          DEFAULT: "var(--primary-9)",
          hover: "var(--primary-10)",
          "on-bg-fill-hover": "var(--neutral-2)",
          "on-bg-fill": "var(--white)",
        },
        secondary: {
          DEFAULT: "var(--secondary-9)",
          hover: "var(--secondary-10)",
          "on-bg-fill-hover": "var(--neutral-2)",
          "on-bg-fill": "var(--white)",
        },
        cyan: {
          DEFAULT: "var(--cyan-9)",
          active: "var(--cyan-10)",
          hover: "var(--cyan-11)",
        },
        error: {
          DEFAULT: "var(--error-9)",
          active: "var(--error-10)",
          hover: "var(--error-10)",
          "on-bg-fill": "var(--error-1)",
        },
        info: {
          DEFAULT: "var(--info-9)",
          active: "var(--info-10)",
          hover: "var(--info-10)",
          "on-bg-fill": "var(--info-1)",
        },
        inverse: {
          DEFAULT: "var(--neutral-1)",
          secondary: "var(--neutral-2)",
          tertiary: "var(--neutral-3)",
        },
        success: {
          DEFAULT: "var(--success-9)",
          active: "var(--success-10)",
          hover: "var(--success-10)",
          "on-bg-fill": "var(--success-1)",
        },
        orange: {
          DEFAULT: "var(--orange-9)",
          active: "var(--orange-11)",
          hover: "var(--orange-10)",
          "on-bg-fill": "var(--orange-1)",
        },
        warning: {
          DEFAULT: "var(--warning-9)",
          active: "var(--warning-10)",
          hover: "var(--warning-10)",
          "on-bg-fill": "var(--warning-1)",
        },
      },
    },
    colors: {
      transparent: "transparent",
      white: "var(--white)",
      black: "var(--black)",
      sidebar: {
        "active-text": "var(--sidebar-active-text)",
        primary: {
          9: "var(--sidebar-primary-9)",
          10: "var(--sidebar-primary-10)",
        },
        neutral: {
          2: "var(--sidebar-neutral-2)",
          5: "var(--sidebar-neutral-5)",
          10: "var(--sidebar-neutral-10)",
          11: "var(--sidebar-neutral-11)",
          12: "var(--sidebar-neutral-12)",
          alpha: {
            5: "var(--sidebar-neutral-alpha-5)",
          },
        },
      },
    },
    keyframes: {
      slideDown: {
        from: { height: 0 },
        to: { height: 'var(--radix-accordion-content-height)' },
      },
      slideUp: {
        from: { height: 'var(--radix-accordion-content-height)' },
        to: { height: 0 },
      },
    },
    animation: {
      slideDown: 'slideDown 300ms cubic-bezier(0.87, 0, 0.13, 1)',
      slideUp: 'slideUp 300ms cubic-bezier(0.87, 0, 0.13, 1)',
    },
  },
  plugins: [require("tailwindcss-animate")],
};
