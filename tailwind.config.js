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
    },

    // these values are extended so they can use the color's defined
    extend: {
      backgroundColor: {
        secondary: "var(--neutral-2)",
        tertiary: "var(--neutral-3)",
        background: "var(--neutral-1)",
        fill: {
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
          fill: "var(--neutral-9)",
        },
        surface: {
          active: "var(--neutral-alpha-5)",
          disabled: "var(--neutral-alpha-3)",
          hover: "var(--neutral-alpha-4)",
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
          surface: "var(--neutral-alpha-3)",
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
      },
      textColor: {
        disabled: "var(--neutral-alpha-8)",
        tertiary: "var(--neutral-10)",
        text: "var(--neutral-12)",
        primary: {
          DEFAULT: "var(--primary-9)",
          hover: "var(--primary-10)",
          "on-bg-fill-hover": "var(--neutral-2)",
          "on-bg-fill": "var(--base-white)",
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
        secondary: "var(--neutral-11)",
        success: {
          DEFAULT: "var(--success-9)",
          active: "var(--success-10)",
          hover: "var(--success-10)",
          "on-bg-fill": "var(--success-1)",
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
      white: "var(--white)",
      black: "var(--black)",
      // only meant to use use for sidebar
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
  },
  plugins: [],
};
