// Every value here can be changed in Admin → Text.
export const TEXT = {
  form_title: "Verify your email *", form_email: "Email address", form_request: "Request code",
  form_resend: "Resend code", form_code: "Email code", form_verify: "Verify",
  form_expiry: "It expires after 10 minutes.", form_agent: "Enter your agent’s referral ID *",
  form_continue: "Continue Your Progress", reviews_empty: "", reviews_more: "", about_word_limit: "28", legal_word_limit: "40",
  form_padding: "24", form_spacing: "12", section_padding: "80",
  email_verify_subject: "Verify your email", email_signin_subject: "Your sign-in code",
  email_verify_line: "Enter this code to verify your email.", email_signin_line: "Welcome back. Enter this code to continue.",
  email_expiry_line: "It expires after 10 minutes. Never share it.",
  email_padding: "28", email_spacing: "16", email_code_size: "32",
};
export type SiteText = typeof TEXT;
