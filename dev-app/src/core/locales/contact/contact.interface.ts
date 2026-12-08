export interface ContactSectionLocale {
  infoCard: {
    title: string;
    description: string;
    directChannelTitle: string;
    directChannelDescription: string;
    responseTime: string;
    privacyNotice: string;
  };
  form: {
    nameLabel: string;
    namePlaceholder: string;
    emailLabel: string;
    emailPlaceholder: string;
    subjectLabel: string;
    subjectPlaceholder: string;
    messageLabel: string;
    messagePlaceholder: string;
    submitButton: string;
    submittingButton: string;
  };
  successView: {
    title: string;
    description: string;
    sendAnotherButton: string;
  };
  messages: {
    requiredFieldsError: string;
    invalidEmailError: string;
    toastSuccessMessage: string;
    toastSuccessTitle: string;
    timeoutError: string;
    networkError: string;
    toastErrorTitle: string;
  };
}
