export const isValidEmail = (email) =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

export const isStrongPassword = (password) => {
  if (!password || password.length < 6)
    return "Password should have at least 6 characters.";
  if (!/[A-Z]/.test(password))
    return "Password must include at least one uppercase letter.";
  if (!/[a-z]/.test(password))
    return "Password must include at least one lowercase letter.";
  if (!/[0-9]/.test(password))
    return "Password must include at least one digit.";
  if (!/[!@#$%^&*(),.?\":{}|<>]/.test(password))
    return "Password must include at least one special character.";
  return null;
};