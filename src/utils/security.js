/**
 * Simple hash function for Voter IDs to ensure anonymity
 * Note: For a real production app, use a strong cryptographically secure hash like SHA-256 with salt.
 */
export const hashVoterId = (id) => {
  let hash = 0;
  for (let i = 0; i < id.length; i++) {
    const char = id.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash; // Convert to 32bit integer
  }
  return Math.abs(hash).toString(16);
};

/**
 * Basic input sanitization to prevent XSS. 
 * Note: React inherently protects against XSS in rendering, but it's good practice for inputs.
 */
export const sanitizeInput = (input) => {
  if (typeof input !== 'string') return input;
  return input.replace(/[<>'"&;]/g, function(match) {
    const escapeMap = {
      '<': '&lt;',
      '>': '&gt;',
      "'": '&#39;',
      '"': '&quot;',
      '&': '&amp;',
      ';': '&#59;',
    };
    return escapeMap[match];
  });
};

/**
 * Generate a random 8-character alphanumeric receipt code.
 */
export const generateReceiptCode = () => {
  return Math.random().toString(36).substring(2, 10).toUpperCase();
};
