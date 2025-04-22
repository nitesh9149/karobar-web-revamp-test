export const TOKEN_KEY = "__token__";
export const SIDEBAR_KEY = "isSidebarOpen";
export const BUSINESS_IDX = "__business_idx__";
export const TABLE_FALLBACK_TEXT = "--";
export const BUSINESS_HEADER_KEY = "X-Business-Idx";
export const PREFERENCES_KEY = "__preferences__";
export const AMOUNT_VISIBILITY_KEY = "__amount_visibility__";
export const FEATURE_SETTING_KEY = "__feature_settings__";
export const TRANSACTION_SETTINGS_KEY = "__transaction_settings__";
export const INVENTORY_SETTINGS_KEY = "__inventory_settings__";
export const STAFF_ROLES = "__staff_roles__";
export const APPLOCK_STATUS = "__applock__status__";
export const LAST_USED_PREFIX_KEY = "__last_used_prefix__";

export const TRANSACTION_STATUS = {
  paid: "PAID",
  unpaid: "UNPAID",
  partial: "PARTIAL",
};

export const TRANSACTION_STATUS_BADGE_INTENT_MAPPING = {
  [TRANSACTION_STATUS.paid]: "primarySoft",
  [TRANSACTION_STATUS.partial]: "cyanSoft",
  [TRANSACTION_STATUS.unpaid]: "errorSoft",
};

export const TRANSACTION_TYPE = {
  partyOpeningBalance: "party-opening-balance",
  addMoney: "add-money",
  reduceMoney: "reduce-money",
  transferBalance: "transfer-balance",
  paymentIn: "payment-in",
  paymentOut: "payment-out",
  quotation: "estimate",
  saleReturn: "sale-return",
  purchaseReturn: "purchase-return",
  income: "income",
  expense: "expense",
  sale: "sale",
  purchase: "purchase",
};

export const PROFILE_TYPES = {
  PERSONAL: "personal",
  BUSINESS: "business",
};

export const PAYMENT_ACCOUNT_TYPE_ICON_CLASSNAME_MAPPINGS = {
  bank: {
    className: "bg-surface-info",
    icon: (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width="20"
        height="20"
        fill="none"
        viewBox="0 0 20 20"
      >
        <path
          fill="#3E63DD"
          d="M4.167 14.167V8.334h1.666v5.833H4.167zm5 0V8.334h1.666v5.833H9.167zm-7.5 3.333v-1.666h16.666V17.5H1.667zm12.5-3.333V8.334h1.666v5.833h-1.666zm-12.5-7.5V5L10 .833 18.333 5v1.667H1.667z"
        ></path>
      </svg>
    ),
  },

  cash: {
    className: "bg-surface-primary",
    icon: (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width="20"
        height="20"
        fill="none"
        viewBox="0 0 20 20"
      >
        <path
          fill="#3AB98D"
          d="M2.5 16.667c-.458 0-.85-.163-1.177-.49A1.605 1.605 0 01.833 15V5.834H2.5V15h14.167v1.667H2.5zm3.333-3.334c-.458 0-.85-.163-1.177-.49a1.605 1.605 0 01-.49-1.176V5c0-.458.164-.85.49-1.177.327-.326.719-.49 1.177-.49H17.5c.458 0 .85.164 1.177.49.326.326.49.719.49 1.177v6.667c0 .458-.164.85-.49 1.177-.326.326-.719.49-1.177.49H5.833zM7.5 11.668c0-.458-.163-.85-.49-1.177A1.605 1.605 0 005.833 10v1.667H7.5zm8.333 0H17.5V10c-.458 0-.85.163-1.177.49-.327.326-.49.719-.49 1.177zm-4.166-.833c.694 0 1.284-.244 1.77-.73a2.41 2.41 0 00.73-1.77c0-.695-.243-1.285-.73-1.771a2.41 2.41 0 00-1.77-.73 2.41 2.41 0 00-1.771.73 2.41 2.41 0 00-.73 1.77c0 .695.244 1.285.73 1.771s1.076.73 1.77.73zM5.833 6.667c.459 0 .851-.163 1.177-.49.327-.326.49-.718.49-1.177H5.833v1.667zm11.667 0V5h-1.667c0 .458.163.85.49 1.177.326.327.719.49 1.177.49z"
        ></path>
      </svg>
    ),
  },

  wallet: {
    className: "bg-surface-secondary",
    icon: (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width="20"
        height="20"
        fill="none"
        viewBox="0 0 20 20"
      >
        <path
          fill="#E54666"
          d="M4.167 17.5c-.459 0-.851-.163-1.177-.49a1.605 1.605 0 01-.49-1.177V4.167c0-.459.163-.851.49-1.177.326-.327.718-.49 1.177-.49h11.666c.459 0 .851.163 1.177.49.327.326.49.718.49 1.177h-6.667c-.986 0-1.788.309-2.406.927C7.81 5.712 7.5 6.514 7.5 7.5v5c0 .986.309 1.788.927 2.406.618.618 1.42.927 2.406.927H17.5c0 .459-.163.851-.49 1.177-.326.327-.718.49-1.177.49H4.167zm6.666-3.333c-.458 0-.85-.163-1.177-.49a1.605 1.605 0 01-.49-1.177v-5c0-.458.164-.85.49-1.177.327-.326.719-.49 1.177-.49h5.834c.458 0 .85.164 1.177.49.326.326.49.719.49 1.177v5c0 .458-.164.85-.49 1.177-.327.327-.719.49-1.177.49h-5.834zm2.5-2.917c.361 0 .66-.118.896-.354s.354-.535.354-.896-.118-.66-.354-.896a1.214 1.214 0 00-.896-.354c-.36 0-.66.118-.896.354a1.214 1.214 0 00-.354.896c0 .361.118.66.354.896.237.236.535.354.896.354z"
        ></path>
      </svg>
    ),
  },
};

export const DATE_FILTERS = {
  allDate: "All Date",
  today: "Today",
  yesterday: "Yesterday",
  thisWeek: "This Week",
  thisMonth: "This Month",
  lastMonth: "Last Month",
  thisYear: "This Year",
};
