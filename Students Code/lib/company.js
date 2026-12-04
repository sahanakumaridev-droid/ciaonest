export const COMPANY = {
  name: "CiaoNest Pakistan",
  email: "info@ciaonest.com",
  phone: "+92 329 3444576",
  phoneTel: "+923293444576",
};

/** Landlord web app origin (register / list property). */
export const LANDLORD_APP_URL = (
  process.env.NEXT_PUBLIC_LANDLORD_APP_URL
  ?? (process.env.NODE_ENV === "production"
    ? "https://landlord.ciaonest.com"
    : "http://localhost:5174")
).replace(/\/$/, "");

export const LANDLORD_REGISTER_URL = `${LANDLORD_APP_URL}/register`;

export const SOCIAL_LINKS = {
  facebook: "https://www.facebook.com/profile.php?id=61583946965421",
  instagram: "https://www.instagram.com/ciaonest/",
  linkedin: "https://www.linkedin.com/company/ciaonest/",
  youtube: "https://www.youtube.com/@CiaoNest",
};
