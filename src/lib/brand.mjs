export const siteName = 'Hoverli'
export const supportEmail = 'usehoverli@gmail.com'

export function supportLink(address = supportEmail, topic = '', body = '') {
  const subject = topic ? '?subject=' + encodeURIComponent(siteName + ' · ' + topic) : ''
  const message = body ? (subject ? '&' : '?') + 'body=' + encodeURIComponent(body.replace(/\r?\n/g, '\r\n')) : ''
  return 'mailto:' + address + subject + message
}

// Only verified HTTPS profiles appear in the footer.
export const socialLinks = {
  X: '',
  Facebook: '',
  Instagram: '',
  Pinterest: '',
}
