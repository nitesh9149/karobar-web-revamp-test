import { useUserStore } from "@/stores/user";
import { useBusinessStore } from "@/stores/business";
// import { getFilterKeywordTransKeyFromDateRange } from "@/utils";

function getZeroOrCustom(value) {
  // All of these values null, undefined, 0, "0.00"
  // evaluates to a truthy value due to implicit coercion
  return value == 0 ? "0" : "custom";
}

// `mixpanel-browser` (~400 KB) is loaded lazily on the first tracked event so it
// no longer sits in the shared bundle that loads on every page. Tracking is
// fire-and-forget, so deferring the SDK does not change user-facing behaviour.
let mixpanelPromise;
function getMixpanel() {
  if (!mixpanelPromise) {
    mixpanelPromise = import("mixpanel-browser").then(({ default: mp }) => {
      mp.init(process.env.NEXT_PUBLIC_MIXPANEL_TOKEN, {
        debug: false,
        persistence: "localStorage",
        record_mask_text_selector: "button",
        record_sessions_percent: 0,
        // debug: process.env.NODE_ENV === "development",
      });
      return mp;
    });
  }
  return mixpanelPromise;
}

function withMixpanel(callback) {
  getMixpanel()
    .then(callback)
    .catch(() => {});
}

const mixpanel = {
  reset() {
    withMixpanel((mp) => mp.reset());
  },

  identify(uniqueId, { phoneNumber, email, name }) {
    withMixpanel((mp) => {
      mp.identify(uniqueId);
      mp.people.set({
        name: name ?? "",
        email: email ?? "",
        phoneNumber: phoneNumber ?? "",
      });
    });
  },

  _trackEvent(eventName, properties) {
    const finalProperties = { ...properties };
    const businessIdx = useBusinessStore.getState().business?.idx;

    if (businessIdx) {
      finalProperties["business_idx"] = businessIdx;
    }

    withMixpanel((mp) => mp.track(eventName, finalProperties));
  },

  trackLogin(source) {
    return this._trackEvent("login", { source });
  },

  trackResendOtp() {
    return this._trackEvent("resend_otp");
  },

  trackSwitchProfileInitiate() {
    return this._trackEvent("switch_profile_initiate");
  },

  trackSwitchProfile() {
    return this._trackEvent("switch_profile");
  },

  trackCreateProfile() {
    return this._trackEvent("create_profile");
  },

  trackShowHideHomepageStats(isShow) {
    return this._trackEvent("show_hide_homepage_stats", { show: isShow });
  },

  trackBusinessStat({ stat, statType }) {
    return this._trackEvent("business_stat", {
      stat: stat,
      stat_type: statType,
    });
  },

  trackBusinessAccountCreate({ profileType, category }) {
    const properties = {};

    if (profileType) {
      properties.profile_type = profileType;
    }

    if (category) {
      properties.category = category;
    }

    return this._trackEvent("business_account_created", properties);
  },

  trackCompleteProfile() {
    return this._trackEvent("complete_profile");
  },

  trackShortCutAction(action) {
    return this._trackEvent("shortcut_action", { action });
  },

  trackSearchTransaction() {
    return this._trackEvent("search_transaction");
  },

  trackFilterTransactionByType(type) {
    return this._trackEvent("filter_transaction_by_type", { type });
  },

  trackFilterTransactionByDate(dateRange) {
    // return this._trackEvent("filter_transaction_by_date", {
    //   date_range:
    //     getFilterKeywordTransKeyFromDateRange(dateRange) ?? "customDate",
    // });
  },

  trackTransactionCTA({ type, isBtn = false }) {
    return this._trackEvent("transaction_cta", { type, isBtn });
  },

  trackViewTransactionDetail(type) {
    return this._trackEvent("view_transaction_detail", { type });
  },

  trackViewTransactionAction({
    type,
    download,
    convert,
    print,
    // del for delete since delete is a reserved word
    del,
    generate,
    previewInvoice,
  } = {}) {
    const properties = {};

    if (del) {
      properties["delete"] = del;
    }

    if (convert) {
      properties["convert"] = convert;
    }

    if (download) {
      properties["download"] = download;
    }

    if (previewInvoice) {
      properties["preview_invoice"] = true;
    }

    if (print) {
      properties["print"] = print;
    }

    if (generate) {
      properties["generate"] = generate;
    }

    if (Object.keys(properties).length === 0) {
      return null;
    }

    properties["type"] = type;

    return this._trackEvent("view_transaction_action", properties);
  },

  trackViewTransactionFilters({
    type,
    status,
    sortBy,
    paymentMode,
    incomeExpenseCategory,
  }) {
    const properties = { type };

    if (status) {
      properties.status = status;
    }

    if (sortBy) {
      properties.sort_by = sortBy;
    }

    if (paymentMode) {
      properties.payment_mode = paymentMode;
    }

    if (incomeExpenseCategory) {
      properties.income_expense_category = incomeExpenseCategory;
    }

    return this._trackEvent("view_transaction_filters", properties);
  },

  trackTransactionSettings({
    defaultCashSale,
    incomeTransaction,
    transactionPrefix,
    additionalCharges,
    roundOff,
    enableDueDate,
  }) {
    const properties = {};

    if (defaultCashSale != null) {
      properties["default_cash_sale"] = defaultCashSale;
    }

    if (incomeTransaction != null) {
      properties["income_transaction"] = incomeTransaction;
    }

    if (transactionPrefix != null) {
      properties["transaction_prefix"] = transactionPrefix;
    }

    if (additionalCharges != null) {
      properties["additional_charges"] = additionalCharges;
    }

    if (roundOff != null) {
      properties["round_off"] = roundOff;
    }

    if (enableDueDate != null) {
      properties["due_date"] = enableDueDate;
    }

    if (Object.keys(properties).length === 0) {
      return null;
    }

    return this._trackEvent("transaction_settings", properties);
  },

  trackViewInvoiceAction({ print, download }) {
    const properties = {};

    if (print) {
      properties.print = print;
    }

    if (download) {
      properties.download = download;
    }

    return this._trackEvent("view_invoice_action", properties);
  },

  trackCreateParty({
    type,
    openingBalanceAmount,
    image,
    category,
    email,
    address,
    panNumber,
    ...rest
  } = {}) {
    const properties = { ...rest };

    if (type != null) {
      properties["type"] = type;
    }

    properties["opening_balance_amount"] =
      getZeroOrCustom(openingBalanceAmount);

    properties["opening_balance"] = String(openingBalanceAmount).includes("-")
      ? "to_give"
      : "to_recieve";

    if (image) {
      properties["image"] = image;
    }

    if (category) {
      properties["category"] = category;
    }

    if (email) {
      properties["email"] = email;
    }

    if (address) {
      properties["address"] = address;
    }

    if (panNumber) {
      properties["pan_number"] = panNumber;
    }

    return this._trackEvent("create_party", properties);
  },

  trackSearchParty() {
    return this._trackEvent("search_party");
  },

  trackSortParty(type) {
    return this._trackEvent("filter_party_by_type", { type });
  },

  trackFilterPartyByPartyType(partyType) {
    return this._trackEvent("filter_party_by_party_type", {
      party_type: partyType,
    });
  },

  trackFilterPartyByPaymentType(paymentType) {
    return this._trackEvent("filter_party_by_payment_type", {
      payment_type: paymentType,
    });
  },

  trackViewPartyDetails(isCash) {
    return this._trackEvent("view_party_details", { cash: isCash });
  },

  trackSearchTransactionByParty() {
    return this._trackEvent("search_transaction_by_party");
  },

  trackViewPartyAction({
    viewReport,
    sendReminderUsingWhatsApp,
    setReminder,
    shareTransactionLink,
    share,
    edit,
    deleteAction,
  } = {}) {
    const properties = {};

    if (viewReport != null) {
      properties["view_report"] = viewReport;
    }

    if (sendReminderUsingWhatsApp != null) {
      properties["send_reminder_using_whatsapp"] = sendReminderUsingWhatsApp;
    }

    if (setReminder != null) {
      properties["set_reminder"] = setReminder;
    }

    if (shareTransactionLink != null) {
      properties["share_transaction_link"] = shareTransactionLink;
    }

    if (share != null) {
      properties["share"] = share;
    }

    if (edit != null) {
      properties["edit"] = edit;
    }

    if (deleteAction != null) {
      properties["delete"] = deleteAction;
    }

    return this._trackEvent("view_party_action", properties);
  },

  trackPartySettings({ partyCategory, manageCategory, uploadImage }) {
    const properties = {};

    if (partyCategory != null) {
      properties["party_category"] = partyCategory;
    }
    if (manageCategory != null) {
      properties["manage_category"] = manageCategory;
    }
    if (uploadImage != null) {
      properties["upload_image"] = uploadImage;
    }

    return this._trackEvent("party_settings", properties);
  },

  trackSearchInventory() {
    return this._trackEvent("search_inventory");
  },

  trackSortInventory(type) {
    return this._trackEvent("sort_inventory", { type });
  },

  trackFilterInventoryByCategory() {
    return this._trackEvent("filter_inventory_by_category");
  },

  trackFilterInventoryByStock(stock) {
    return this._trackEvent("filter_inventory_by_stock", { stock: stock });
  },

  trackFilterInventoryByType(type) {
    return this._trackEvent("filter_inventory_by_type", { type: type });
  },

  trackViewItemDetailsTab() {
    return this._trackEvent("view_item_details_tab");
  },

  trackViewItemAction({ edit, deleteAction }) {
    const properties = {};

    if (edit != null) {
      properties["edit"] = edit;
    }

    if (deleteAction != null) {
      properties["delete"] = deleteAction;
    }

    return this._trackEvent("view_item_action", properties);
  },

  trackViewItemTransaction(type) {
    return this._trackEvent("view_item_transaction", { type: type });
  },

  trackInventorySettings({
    uploadImage,
    wholesalePrice,
    mrp,
    itemLocation,
    defaultUnit,
    quantityDecimalPlaces,
  }) {
    const properties = {};

    if (uploadImage != null) {
      properties["upload_image"] = uploadImage;
    }

    if (wholesalePrice != null) {
      properties["wholesale_price"] = wholesalePrice;
    }

    if (mrp != null) {
      properties["mrp"] = mrp;
    }

    if (itemLocation != null) {
      properties["item_location"] = itemLocation;
    }

    if (defaultUnit != null) {
      properties["default_unit"] = defaultUnit;
    }

    if (quantityDecimalPlaces != null) {
      properties["quantity_decimal_places"] = quantityDecimalPlaces;
    }

    return this._trackEvent("inventory_settings", properties);
  },

  trackCreateItem({
    category,
    type,
    openingStock,
    salePrice,
    purchasePrice,
    secondaryUnitSalesPrice,
    unit,
    secondaryUnit,
    lowStockAlert,
    image,
    wholesalePrice,
    mrp,
    code,
    location,
    description,
  } = {}) {
    const properties = {};

    if (category) {
      properties["category"] = category;
    }

    if (type) {
      properties["type"] = type;
    }

    properties["opening_stock"] = getZeroOrCustom(openingStock);
    properties["sale_price"] = getZeroOrCustom(salePrice);
    properties["purchase_price"] = getZeroOrCustom(purchasePrice);
    properties["secondary_unit_sales_price"] = getZeroOrCustom(
      secondaryUnitSalesPrice,
    );

    if (unit) {
      properties["unit"] = unit;
    }

    if (secondaryUnit) {
      properties["secondary_unit"] = secondaryUnit;
    }

    if (lowStockAlert) {
      properties["low_stock_alert"] = lowStockAlert;
    }

    if (image) {
      properties["image"] = image;
    }

    properties["wholesale_price"] = getZeroOrCustom(wholesalePrice);

    properties["mrp"] = getZeroOrCustom(mrp);

    if (code) {
      properties["code"] = code;
    }

    if (location) {
      properties["location"] = location;
    }

    if (description) {
      properties["description"] = description;
    }

    if (properties.isEmpty) {
      return Future.value();
    }

    return this._trackEvent("create_item", properties);
  },

  trackSearchGreetingsCard() {
    return this._trackEvent("search_greetings_card");
  },

  trackEditGreetingCardAction({ frame, hideAppBranding, changeMessage }) {
    const properties = {};

    if (frame != null) {
      properties["select_frame"] = frame;
    }

    if (hideAppBranding != null) {
      properties["hide_app_branding"] = hideAppBranding;
    }

    if (changeMessage != null) {
      properties["change_message"] = changeMessage;
    }

    return this._trackEvent("edit_greeting_card_action", properties);
  },

  trackViewGreetingCardAction({ idx, editDetails, download, share }) {
    const properties = {};

    if (editDetails != null) {
      properties["edit_details"] = editDetails;
    }
    if (download != null) {
      properties["download"] = download;
    }
    if (share != null) {
      properties["share"] = share;
    }

    properties["idx"] = idx;

    return this._trackEvent("view_greeting_card_action", properties);
  },

  trackEditBusinessCardAction({
    frame,
    // cardStyle represents color-index
    cardStyle,
    name,
    businessName,
    businessAddress,
    phoneNumber,
    email,
    logo,
  }) {
    const properties = {};

    if (frame != null) {
      properties["select_frame"] = frame;
    }

    if (cardStyle != null) {
      properties["select_card_style"] = cardStyle;
    }

    if (name != null) {
      properties["name"] = name;
    }

    if (businessName != null) {
      properties["business_name"] = businessName;
    }

    if (businessAddress != null) {
      properties["business_address"] = businessAddress;
    }

    if (phoneNumber != null) {
      properties["phone_number"] = phoneNumber;
    }

    if (email != null) {
      properties["email"] = email;
    }

    if (logo != null) {
      properties["logo"] = logo;
    }

    return this._trackEvent("edit_business_card_action", properties);
  },

  trackViewBusinessCardAction({ download }) {
    const properties = {};

    if (download != null) {
      properties["download"] = download;
    }

    return this._trackEvent("view_business_card_action", properties);
  },

  // not done
  trackViewTutorial({
    homepageWalkthrough,
    partyCategory,
    itemCategory,
    expenseCategory,
    incomeCategory,
    importParty,
    importItem,
  }) {
    const properties = {};

    if (homepageWalkthrough != null) {
      properties["homepage_walkthrough"] = homepageWalkthrough;
    }

    if (partyCategory != null) {
      properties["party_category"] = partyCategory;
    }

    if (itemCategory != null) {
      properties["item_category"] = itemCategory;
    }

    if (expenseCategory != null) {
      properties["expense_category"] = expenseCategory;
    }

    if (incomeCategory != null) {
      properties["income_category"] = incomeCategory;
    }

    if (importParty != null) {
      properties["import_party"] = importParty;
    }

    if (importItem != null) {
      properties["import_item"] = importItem;
    }

    return this._trackEvent("view_tutorial", properties);
  },

  trackSearchCategory({
    partyCategory,
    itemCategory,
    expenseCategory,
    incomeCategory,
  }) {
    const properties = {};

    if (partyCategory != null) {
      properties["party_category"] = partyCategory;
    }

    if (itemCategory != null) {
      properties["item_category"] = itemCategory;
    }

    if (expenseCategory != null) {
      properties["expense_category"] = expenseCategory;
    }

    if (incomeCategory != null) {
      properties["income_category"] = incomeCategory;
    }

    return this._trackEvent("search_category", properties);
  },

  trackAppSettings({
    appearance,
    currency,
    currencyPosition,
    calendar,
    dateFormat,
    numberFormat,
    appLock,
    changePin,
    timeFormat,
  }) {
    const properties = {};

    if (appearance != null) {
      properties["appearance"] = appearance;
    }

    if (currency != null) {
      properties["currency"] = currency;
    }

    if (currencyPosition != null) {
      properties["currency_position"] = currencyPosition;
    }

    if (calendar != null) {
      properties["calendar"] = calendar;
    }

    if (dateFormat != null) {
      properties["date_format"] = dateFormat;
    }

    if (timeFormat != null) {
      properties["time_format"] = timeFormat;
    }

    if (numberFormat != null) {
      properties["number_format"] = numberFormat;
    }

    if (appLock != null) {
      properties["app_lock"] = appLock;
    }

    if (changePin != null) {
      properties["change_pin"] = changePin;
    }

    return this._trackEvent("app_settings", properties);
  },

  trackInvoiceSettings({
    printer,
    // done
    invoiceType,
    // done
    color,

    // done
    changeSignature,
    // done
    uploadSignature,
    // done
    deleteSignature,

    // done
    changeTermsAndConditionsMessage,
    // doen
    showTermsAndConditions,

    // done
    pageSize,

    changeAccount,

    // done
    showBusinessLogo,

    // done
    showPhoneNumber,
    // done
    showAddress,
    // done
    showEmail,

    // done
    showSignature,
    // done
    showBankAccount,
    // done
    showRegistrationNumber,
    // done
    showPartyBalance,
    // done
    showItemUnit,
    // done
    hideKarobarBranding,
  }) {
    const properties = {};

    if (printer != null) {
      properties["printer"] = printer;
    }
    if (invoiceType != null) {
      properties["invoice_type"] = invoiceType;
    }
    if (color != null) {
      properties["color"] = color;
    }

    if (changeSignature != null) {
      properties["change_signature"] = changeSignature;
    }
    if (uploadSignature != null) {
      properties["upload_signature"] = uploadSignature;
    }
    if (deleteSignature != null) {
      properties["delete_signature"] = deleteSignature;
    }
    if (changeTermsAndConditionsMessage != null) {
      properties["change_terms_and_conditions_message"] =
        changeTermsAndConditionsMessage;
    }
    if (showTermsAndConditions != null) {
      properties["show_terms_and_conditions"] = showTermsAndConditions;
    }
    if (pageSize != null) {
      properties["page_size"] = pageSize;
    }
    if (changeAccount != null) {
      properties["change_account"] = changeAccount;
    }
    if (showBusinessLogo != null) {
      properties["show_business_logo"] = showBusinessLogo;
    }
    if (showPhoneNumber != null) {
      properties["show_phone_number"] = showPhoneNumber;
    }
    if (showAddress != null) {
      properties["show_address"] = showAddress;
    }
    if (showEmail != null) {
      properties["show_email"] = showEmail;
    }
    if (showSignature != null) {
      properties["show_signature"] = showSignature;
    }
    if (showBankAccount != null) {
      properties["show_bank_account"] = showBankAccount;
    }
    if (showRegistrationNumber != null) {
      properties["show_registration_number"] = showRegistrationNumber;
    }
    if (showPartyBalance != null) {
      properties["show_party_balance"] = showPartyBalance;
    }
    if (showItemUnit != null) {
      properties["show_item_unit"] = showItemUnit;
    }
    if (hideKarobarBranding != null) {
      properties["hide_karobar_branding"] = hideKarobarBranding;
    }

    const isPropertiesEmpty = Object.keys(properties).length === 0;

    if (isPropertiesEmpty) {
      return null;
    }

    return this._trackEvent("invoice_settings", properties);
  },

  trackImportAction({ isParty, downloadSample, uploadFile }) {
    const properties = {};

    if (isParty) {
      properties["type"] = isParty ? "party" : "item";
    }

    if (downloadSample != null) {
      properties["download_sample"] = downloadSample;
    }

    if (uploadFile != null) {
      properties["upload_file"] = uploadFile;
    }

    return this._trackEvent("import_action", properties);
  },

  trackWatchTutorialVideo({ title, link }) {
    return this._trackEvent("watch_tutorial_video", {
      title: title,
      video_link: link,
    });
  },

  trackViewFaqCategory(idx) {
    return this._trackEvent("view_faq_category", { idx: idx });
  },

  trackViewFaq({ categoryIdx, faqIdx }) {
    return this._trackEvent("view_faq", {
      category_idx: categoryIdx,
      faq_idx: faqIdx,
    });
  },

  trackWatchFaqVideo({ faqIdx, videoLink }) {
    return this._trackEvent("watch_faq_video", {
      faq_idx: faqIdx,
      video_link: videoLink,
    });
  },

  trackContactDetailsAction({ type, requestCallback, giveFeedback }) {
    const properties = {};

    if (type != null) {
      properties["type"] = type;
    }

    if (requestCallback != null) {
      properties["request_callback"] = requestCallback;
    }

    if (giveFeedback != null) {
      properties["give_feedback"] = giveFeedback;
    }

    return this._trackEvent("contact_details_action", properties);
  },

  trackNotifyMe({ thermalPrinter }) {
    const properties = {};
    if (thermalPrinter != null) {
      properties["thermal_printer"] = thermalPrinter;
    }
    return this._trackEvent("notify_me", properties);
  },

  trackNotificationPopover() {
    return this._trackEvent("notification_popover");
  },

  // some what done
  trackNotificationAction({
    type,
    idx,
    readMore,
    referFriends,
    referMore,
    renewSubscription,
    tryNow,
    watchVideo,
    viewDashboard,
    viewItemDetails,
    myEarnings,
    viewResponse,
    sendLinkAgain,
    sendReminder,
    openLink,
  }) {
    const properties = {};
    if (idx != null) {
      properties["idx"] = idx;
    }
    if (readMore != null) {
      properties["read_more"] = readMore;
    }

    if (referFriends != null) {
      properties["refer_friends"] = referFriends;
    }
    if (referMore != null) {
      properties["refer_more"] = referMore;
    }
    if (renewSubscription != null) {
      properties["renew_subscription"] = renewSubscription;
    }
    // done
    if (tryNow != null) {
      properties["try_now"] = tryNow;
    }
    // done
    if (watchVideo != null) {
      properties["watch_video"] = watchVideo;
    }
    if (viewDashboard != null) {
      properties["view_dashboard"] = viewDashboard;
    }
    if (viewItemDetails != null) {
      properties["view_item_details"] = viewItemDetails;
    }
    if (myEarnings != null) {
      properties["my_earnings"] = myEarnings;
    }
    if (viewResponse != null) {
      properties["view_response"] = viewResponse;
    }
    if (sendLinkAgain != null) {
      properties["send_link_again"] = sendLinkAgain;
    }
    if (sendReminder != null) {
      properties["send_reminder"] = sendReminder;
    }

    // done
    if (openLink != null) {
      properties["open_link"] = openLink;
    }

    properties["type"] = type;

    return this._trackEvent("notification_action", properties);
  },

  trackCreateUnit({ name, short }) {
    return this._trackEvent("create_unit", {
      name: name,
      short: short,
    });
  },

  trackCreateCategory({ name, type }) {
    return this._trackEvent("create_category", {
      name: name,
      type: type,
    });
  },

  trackCreateReminder({ type, frequency }) {
    return this._trackEvent("create_reminder", {
      type: type,
      frequency: frequency,
    });
  },

  trackCreateAccount({ accountType }) {
    return this._trackEvent("create_account", {
      account_type: accountType,
    });
  },

  trackCreateTransaction({
    type,
    party,
    partyType,
    note,
    category,
    status,
    mode,
    items,
    itemsCount,
    discount,
    tax,
    additionalCosts,
    dueDate,
    roundOff,
    images,
    amount,
    saveAndAddNew,
  }) {
    const properties = {};
    properties["type"] = type;

    if (party !== undefined) {
      properties["party"] = Boolean(party);
    }

    if (partyType !== undefined) {
      properties["party_type"] = partyType;
    }

    if (note !== undefined) {
      properties["note"] = Boolean(note);
    }

    if (category !== undefined) {
      properties["category"] = Boolean(category);
    }

    if (status != null) {
      properties["status"] = status;
    }

    if (mode !== undefined) {
      properties["mode"] = mode;
    }

    if (items != null) {
      properties["items"] = items;
    }

    if (itemsCount !== undefined) {
      properties["items_count"] = itemsCount;
    }

    if (discount !== undefined) {
      properties["discount"] = Boolean(Number(discount));
    }

    if (tax !== undefined) {
      properties["tax"] = Boolean(Number(tax));
    }

    if (additionalCosts !== undefined) {
      properties["additional_costs"] = additionalCosts;
    }

    if (dueDate !== undefined) {
      properties["due_date"] = Boolean(dueDate);
    }

    if (roundOff !== undefined) {
      properties["round_off"] = Boolean(Number(roundOff));
    }

    if (images !== undefined) {
      properties["images"] = images;
    }

    if (saveAndAddNew !== undefined) {
      properties["save_and_add_new"] = Boolean(saveAndAddNew);
    }

    properties["amount"] = amount ?? 0;
    properties["mode"] = mode ?? "Cash";

    return this._trackEvent("create_transaction", properties);
  },

  trackCreateItemTransaction({ type, quantity, rate }) {
    return this._trackEvent("create_item_transaction", {
      type: type,
      quantity: getZeroOrCustom(quantity),
      rate: getZeroOrCustom(rate),
    });
  },

  trackBuySubscriptionCTA({
    plan,
    isExtend = false,
    applyCoupon,
    paymentMethod,
  }) {
    const properties = {};
    if (applyCoupon != null) {
      properties["apply_coupon"] = applyCoupon;
    }
    if (paymentMethod != null) {
      properties["payment_method"] = paymentMethod;
    }

    properties["plan"] = plan;
    properties["is_extend"] = isExtend;

    return this._trackEvent("buy_subscription_cta", properties);
  },

  trackBuySubscriptionSuccess({ plan, coupon, paymentMethod }) {
    return this._trackEvent("buy_subscription_success", {
      plan: plan,
      coupon: coupon,
      payment_method: paymentMethod,
    });
  },

  trackBuySubscriptionFailure({ plan, coupon, paymentMethod, error }) {
    return this._trackEvent("buy_subscription_failure", {
      plan: plan,
      coupon: coupon,
      payment_method: paymentMethod,
      error: error,
    });
  },

  trackPaymentAccountAddDialog() {
    return this._trackEvent("payment_account_add_dialog");
  },

  trackViewPaymentAccReportAction({
    search,
    printPdf,
    downloadExcel,
    downloadPdf,
  }) {
    const properties = {};

    if (search) {
      properties.search = search;
    }

    if (printPdf) {
      properties.printPdf = printPdf;
    }

    if (downloadExcel) {
      properties.downloadExcel = downloadExcel;
    }

    if (downloadPdf) {
      properties.downloadPdf = downloadPdf;
    }

    return this._trackEvent("view_payment_account_report_action", properties);
  },

  trackViewPermissionsDialog() {
    return this._trackEvent("view_permissions_dialog");
  },

  trackStaffEditPermissions() {
    return this._trackEvent("staff_edit_permission");
  },

  trackViewReportFilters({
    type,
    itemIdx,
    search,
    status,
    sortBy,
    date,
    dateRange,
    transactionType,
    itemCategory,
    rateList,
    incomeExpenseCategory,
    paymentAccount,
  }) {
    const properties = {};

    if (type) {
      properties.type = type;
    }

    if (itemIdx) {
      properties.item_idx = itemIdx;
    }

    if (search) {
      properties.search = search;
    }

    if (status) {
      properties.status = status;
    }

    if (sortBy) {
      properties.sort_by = sortBy;
    }

    if (date) {
      properties.date = date;
    }

    // if (dateRange) {
    //   const calendarType = useUserStore.getState().preferences?.calendarType;
    //   properties.date_filter =
    //     getFilterKeywordTransKeyFromDateRange(dateRange, calendarType) ??
    //     "custom";
    // }

    if (transactionType) {
      properties.transaction_type = transactionType;
    }

    if (itemCategory) {
      properties.item_category = itemCategory;
    }

    if (rateList) {
      properties.rate_list = rateList;
    }

    if (incomeExpenseCategory) {
      properties.income_expense_category = incomeExpenseCategory;
    }

    if (paymentAccount) {
      properties.payment_account = paymentAccount;
    }

    return this._trackEvent("view_report_filters", properties);
  },

  trackViewReportAction({ type, downloadPdf, downloadExcel, printPdf }) {
    const properties = {};

    if (type) {
      properties.type = type;
    }

    if (printPdf) {
      properties.print_pdf = printPdf;
    }

    if (downloadExcel) {
      properties.download_excel = downloadExcel;
    }

    if (downloadPdf) {
      properties.download_pdf = downloadPdf;
    }

    return this._trackEvent("view_report_action", properties);
  },

  trackStaffAddSuccess() {
    return this._trackEvent("staff_add_success");
  },

  trackStaffInviteLinkCopy() {
    return this._trackEvent("staff_invite_link_copy");
  },

  trackViewStaffAction({ edit, del, link }) {
    const properties = {};

    if (edit) {
      properties.edit = edit;
    }

    if (del) {
      properties.delete = del;
    }

    if (link) {
      properties.link = link;
    }

    return this._trackEvent("staff_action", properties);
  },

  trackStaffDetailEdit({ role, origin, permissions }) {
    const properties = {};

    if (role) {
      properties.role = role;
    }

    if (permissions) {
      properties.permissions = permissions;
    }

    if (Object.keys(properties).length === 0) {
      return null;
    }

    if (origin) {
      properties.origin = origin;
    }

    return this._trackEvent("staff_detail_edit", properties);
  },

  trackInvitationStatus({ action }) {
    const properties = { action };
    return this._trackEvent("invitation_status", properties);
  },

  trackPageView(eventName, properties) {
    return this._trackEvent(`${eventName}Route`, properties);
  },
};

export default mixpanel;
