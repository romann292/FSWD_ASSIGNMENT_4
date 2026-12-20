// Client-side checks that mirror the backend DTO rules (class-validator),
// so users see problems before a request is sent. The backend still validates everything.

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function lengthRule(value, label, min, max) {
  const text = (value ?? '').trim();
  if (text.length < min) {
    return min === 1 ? `${label} is required.` : `${label} must be at least ${min} characters.`;
  }
  if (text.length > max) return `${label} must not exceed ${max} characters.`;
  return null;
}

function compact(errors) {
  return Object.fromEntries(Object.entries(errors).filter(([, message]) => message));
}

export function validateLogin({ email, password }) {
  return compact({
    email: !EMAIL_PATTERN.test((email ?? '').trim()) ? 'Enter a valid email address.' : null,
    password: !password ? 'Enter your password.' : null,
  });
}

export function validateRegister({ fullName, email, password, confirmPassword }) {
  let passwordError = null;
  if (!password || password.length < 8) passwordError = 'Password must be at least 8 characters.';
  else if (password.length > 72) passwordError = 'Password must not exceed 72 characters.';
  else if (!/[A-Za-z]/.test(password) || !/\d/.test(password))
    passwordError = 'Password must contain at least one letter and one digit.';

  return compact({
    fullName: lengthRule(fullName, 'Full name', 3, 80),
    email: !EMAIL_PATTERN.test((email ?? '').trim()) ? 'Enter a valid email address.' : null,
    password: passwordError,
    confirmPassword: password !== confirmPassword ? 'Passwords do not match.' : null,
  });
}

export function validateRequest({ title, description, categoryId, building, room, priority }) {
  return compact({
    title: lengthRule(title, 'Title', 5, 100),
    description: lengthRule(description, 'Description', 20, 1000),
    categoryId: !categoryId ? 'Choose a category.' : null,
    building: lengthRule(building, 'Building', 2, 80),
    room: lengthRule(room, 'Room', 1, 30),
    priority: !['LOW', 'MEDIUM', 'HIGH'].includes(priority) ? 'Choose a priority.' : null,
  });
}

export function validateCategory({ name, description }) {
  return compact({
    name: lengthRule(name, 'Name', 3, 50),
    description: lengthRule(description, 'Description', 10, 300),
  });
}

export function validateResolution(note) {
  return lengthRule(note, 'Resolution note', 20, 1000);
}

export function validateReopenReason(reason) {
  return lengthRule(reason, 'Reason', 10, 500);
}

export function validateFeedback({ rating, comment }) {
  return compact({
    rating: !(rating >= 1 && rating <= 5) ? 'Choose a rating from 1 to 5 stars.' : null,
    comment: (comment ?? '').trim().length > 500 ? 'Comment must not exceed 500 characters.' : null,
  });
}
